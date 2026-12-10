import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// ——— The in-app folder browser (the registry's Browse…) ———
// Nothing here opens an OS dialog. The server runs on the operator's machine, so it can list a
// directory itself and the page renders the listing — the dialog appears with the first paint
// instead of after a PowerShell cold start (measured 4.0 s before the picker even began, 10 s end
// to end). This is the same approach jantje-app's FileExplorer takes: an HTML file browser, one
// window, instant.
//
// The endpoint is read-only: it lists folders, never files, never writes. The person picks a
// directory and the registry stores that absolute path.

/** One folder in a listing. */
export interface FolderEntry {
	name: string;
	/** Absolute path, ready to store as the project folder. */
	path: string;
}

/** A directory listing: where we are, how to go up, and the folders inside. */
export interface FolderListing {
	/** The absolute directory being listed. */
	path: string;
	/** The parent directory, or null at a drive/filesystem root. */
	parent: string | null;
	/** Breadcrumb segments from the root: [{ label, path }] — clickable. */
	crumbs: Array<{ label: string; path: string }>;
	/** Child folders, name-sorted, case-insensitively. */
	entries: FolderEntry[];
	/** True when this is the synthetic root (drive list on Windows, `/` elsewhere). */
	isRoot: boolean;
}

export type BrowseOutcome = { ok: true; listing: FolderListing } | { ok: false; status: number; error: string };

/** Where browsing starts: the workspace root when it exists, else the home folder. */
export function browseStartDir(): string {
	const root = process.env.MONSTER_WORKSPACE_ROOT ?? 'E:\\data.monster';
	try {
		if (fs.statSync(root).isDirectory()) return path.resolve(root);
	} catch {
		/* fall through */
	}
	return os.homedir();
}

/** The Windows drive list — the one place a filesystem has no parent. */
function windowsDrives(): FolderEntry[] {
	const out: FolderEntry[] = [];
	for (let c = 'A'.charCodeAt(0); c <= 'Z'.charCodeAt(0); c++) {
		const drive = `${String.fromCharCode(c)}:\\`;
		try {
			if (fs.statSync(drive).isDirectory()) out.push({ name: drive, path: drive });
		} catch {
			/* no such drive */
		}
	}
	return out;
}

/** Breadcrumb segments for an absolute path, each carrying the path it navigates to. */
function crumbsFor(target: string, platform: NodeJS.Platform): Array<{ label: string; path: string }> {
	const parsed = path.parse(target);
	const crumbs: Array<{ label: string; path: string }> = [];
	if (platform === 'win32') {
		if (!parsed.root) return crumbs;
		crumbs.push({ label: parsed.root.replace(/\\$/, '') || parsed.root, path: parsed.root });
	} else {
		crumbs.push({ label: '/', path: '/' });
	}
	const rel = target.slice(parsed.root.length);
	let acc = parsed.root;
	for (const part of rel.split(/[\\/]+/).filter(Boolean)) {
		acc = path.join(acc, part);
		crumbs.push({ label: part, path: acc });
	}
	return crumbs;
}

/** List the folders inside `target` (absolute). `''` means the starting folder. */
export function browseFolders(
	target: string,
	platform: NodeJS.Platform = process.platform,
	startDir: string = browseStartDir()
): BrowseOutcome {
	const wanted = target.trim();
	// The synthetic root: no path, or a bare drive on Windows.
	if (!wanted && platform === 'win32') {
		return {
			ok: true,
			listing: {
				path: '',
				parent: null,
				crumbs: [],
				entries: windowsDrives(),
				isRoot: true
			}
		};
	}
	const dir = path.resolve(wanted || startDir);
	let stat: fs.Stats;
	try {
		stat = fs.statSync(dir);
	} catch {
		return { ok: false, status: 404, error: `folder not found: ${dir}` };
	}
	if (!stat.isDirectory()) return { ok: false, status: 400, error: `not a folder: ${dir}` };

	let dirents: fs.Dirent[];
	try {
		dirents = fs.readdirSync(dir, { withFileTypes: true });
	} catch (e) {
		return {
			ok: false,
			status: 403,
			error: `cannot read ${dir}: ${e instanceof Error ? e.message : String(e)}`
		};
	}
	const entries: FolderEntry[] = dirents
		.filter((d) => {
			// folders, plus junctions/symlinks that point at folders (a Windows shortcut to a folder)
			if (d.isDirectory()) return true;
			if (!d.isSymbolicLink()) return false;
			try {
				return fs.statSync(path.join(dir, d.name)).isDirectory();
			} catch {
				return false;
			}
		})
		.filter((d) => !d.name.startsWith('$') && d.name !== 'System Volume Information')
		.map((d) => ({ name: d.name, path: path.join(dir, d.name) }))
		.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

	const parent = path.dirname(dir) === dir ? null : path.dirname(dir);
	return {
		ok: true,
		listing: { path: dir, parent, crumbs: crumbsFor(dir, platform), entries, isRoot: false }
	};
}
