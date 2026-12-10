import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { env } from '$lib/server/env';

// ——— Version + updates (2026-12-10) ———
// data.monster (Tauri) updates through a signed installer feed and lets the person choose to
// install. monster.work is not a desktop app, so the same choice lands on its two halves:
//
//  · the HOSTED SPA (app.monster.work) deploys on every push — there is nothing to choose, only
//    a page that may be running older code than the server it talks to. That is the reload toast:
//    a page compares its own build commit with the server's.
//  · the LOCAL SERVER (47190) is the real install: a git checkout it can pull, build and restart.
//    That is where "Update available → Update now" belongs, with the same state machine
//    data.monster's updater uses.
//
// Everything here is read-only except applyUpdate(), which refuses to run when the tree is dirty
// or a cluster is live — an update must never eat someone's uncommitted work or a running run.

/** What this build is: stamped by vite at build time. */
export const BUILD = {
	commit: import.meta.env.BUILD_COMMIT ?? 'unknown',
	builtAt: import.meta.env.BUILD_TIME ?? ''
};

/** The repo root that holds the app folder — the checkout an update pulls. */
export function repoRoot(): string {
	return path.resolve(process.cwd(), '..');
}

/** Run git in the repo root, returning trimmed stdout; throws with git's own words on failure. */
function git(args: string[], timeout = 20_000): string {
	return execFileSync('git', args, {
		cwd: repoRoot(),
		encoding: 'utf8',
		timeout,
		windowsHide: true
	}).trim();
}

function gitSafe(args: string[], timeout = 20_000): string | null {
	try {
		return git(args, timeout);
	} catch {
		return null;
	}
}

/** The checkout's state: commit, branch, and whether anything is uncommitted. */
export interface CheckoutState {
	commit: string;
	branch: string;
	dirty: boolean;
	/** False when this is not a git checkout at all (a tarball install). */
	isRepo: boolean;
}

export function checkoutState(): CheckoutState {
	const commit = gitSafe(['rev-parse', '--short=7', 'HEAD']);
	if (commit === null) return { commit: 'unknown', branch: '', dirty: false, isRepo: false };
	const branch = gitSafe(['rev-parse', '--abbrev-ref', 'HEAD']) ?? '';
	// --porcelain lists exactly the paths git would refuse to overwrite
	const status = gitSafe(['status', '--porcelain']) ?? '';
	return { commit, branch, dirty: status.length > 0, isRepo: true };
}

export interface UpdateCheck {
	/** The commit this server is running. */
	current: string;
	/** The newest commit on origin/main, when it could be read. */
	latest: string | null;
	/** How many commits behind origin/main (0 = current). */
	behind: number;
	updateAvailable: boolean;
	dirty: boolean;
	isRepo: boolean;
	branch: string;
	/** Why the check could not answer, when it could not (offline, no git, no remote). */
	error: string | null;
}

const CHECK_TTL_MS = 5 * 60_000;
let lastCheck: { at: number; value: UpdateCheck } | null = null;

/** Compare HEAD with origin/main. `fetch` refreshes the remote ref first (the only network call). */
export function checkForUpdate(opts: { fetch?: boolean; now?: number } = {}): UpdateCheck {
	const now = opts.now ?? Date.now();
	if (!opts.fetch && lastCheck && now - lastCheck.at < CHECK_TTL_MS) return lastCheck.value;

	const state = checkoutState();
	if (!state.isRepo) {
		const value: UpdateCheck = {
			current: 'unknown',
			latest: null,
			behind: 0,
			updateAvailable: false,
			dirty: false,
			isRepo: false,
			branch: '',
			error: 'this install is not a git checkout — update it the way you installed it'
		};
		lastCheck = { at: now, value };
		return value;
	}

	// The fetch is best-effort: offline is a "could not check", never a failure to run.
	const fetched = opts.fetch === false ? null : gitSafe(['fetch', '--quiet', 'origin', 'main'], 60_000);
	const remote = gitSafe(['rev-parse', '--short=7', 'origin/main']);
	const behindRaw = remote ? gitSafe(['rev-list', '--count', `HEAD..origin/main`]) : null;
	const behind = behindRaw === null ? 0 : Number(behindRaw) || 0;
	const error =
		remote === null
			? fetched === null
				? 'could not reach the remote (offline?)'
				: 'no origin/main to compare against'
			: null;

	const value: UpdateCheck = {
		current: state.commit,
		latest: remote,
		behind,
		updateAvailable: behind > 0,
		dirty: state.dirty,
		isRepo: true,
		branch: state.branch,
		error
	};
	lastCheck = { at: now, value };
	return value;
}

/** Drop the cached check — the apply path calls this so the next read is honest. */
export function forgetUpdateCheck(): void {
	lastCheck = null;
}

// ——— Applying an update ———

export type UpdateStep = { name: string; ok: boolean; output: string };

export interface UpdateResult {
	ok: boolean;
	/** Which step stopped it, when one did. */
	failedStep: string | null;
	steps: UpdateStep[];
	/** The commit after the pull, when it succeeded. */
	commit: string | null;
	error: string | null;
}

export type ApplyDeps = {
	/** Why the update must not run right now, or null when it may. */
	blocked?: () => string | null;
	run?: (cmd: string, args: string[], cwd: string) => { ok: boolean; output: string };
};

/** The exact commands the button will run — shown in the UI before anything happens. */
export const UPDATE_COMMANDS = ['git pull --ff-only origin main', 'npm ci', 'npm run build'] as const;

/**
 * Apply an update: pull, install dependencies, build. Never touches the server process — the
 * caller restarts it (the new build is on disk; the running server keeps serving until then).
 *
 * Refuses, with a sentence, when: the install is not a git checkout, the working tree has
 * uncommitted changes (a pull would eat them), or something is running (a build mid-run would
 * swap files under a live cluster).
 */
export function applyUpdate(deps: ApplyDeps = {}): UpdateResult {
	const run =
		deps.run ??
		((cmd: string, args: string[], cwd: string) => {
			try {
				const output = execFileSync(cmd, args, {
					cwd,
					encoding: 'utf8',
					timeout: 10 * 60_000,
					windowsHide: true,
					stdio: ['ignore', 'pipe', 'pipe']
				});
				return { ok: true, output: String(output).slice(-4000) };
			} catch (e) {
				const err = e as { stdout?: unknown; stderr?: unknown; message?: string };
				const output = `${String(err.stdout ?? '')}${String(err.stderr ?? '')}${err.message ?? ''}`;
				return { ok: false, output: output.slice(-4000) };
			}
		});

	const steps: UpdateStep[] = [];
	const fail = (name: string, output: string): UpdateResult => {
		steps.push({ name, ok: false, output });
		return { ok: false, failedStep: name, steps, commit: null, error: `${name} failed` };
	};

	const blocked = deps.blocked?.() ?? null;
	if (blocked) return { ok: false, failedStep: null, steps, commit: null, error: blocked };

	const state = checkoutState();
	if (!state.isRepo) {
		return {
			ok: false,
			failedStep: null,
			steps,
			commit: null,
			error: 'this install is not a git checkout — update it the way you installed it'
		};
	}
	if (state.dirty) {
		return {
			ok: false,
			failedStep: null,
			steps,
			commit: null,
			error:
				'you have uncommitted changes in this checkout — commit or stash them first, so the update cannot overwrite your work'
		};
	}

	const root = repoRoot();
	const pull = run('git', ['pull', '--ff-only', 'origin', 'main'], root);
	const pullStep = { name: UPDATE_COMMANDS[0], ok: pull.ok, output: pull.output };
	steps.push(pullStep);
	if (!pull.ok) return { ok: false, failedStep: pullStep.name, steps, commit: null, error: 'git pull failed' };

	const ci = run('npm', ['ci'], root);
	const ciStep = { name: UPDATE_COMMANDS[1], ok: ci.ok, output: ci.output };
	steps.push(ciStep);
	if (!ci.ok) return { ok: false, failedStep: ciStep.name, steps, commit: null, error: 'npm ci failed' };

	const build = run('npm', ['run', 'build'], path.join(root, 'app'));
	const buildStep = { name: UPDATE_COMMANDS[2], ok: build.ok, output: build.output };
	steps.push(buildStep);
	if (!build.ok) return { ok: false, failedStep: buildStep.name, steps, commit: null, error: 'build failed' };

	forgetUpdateCheck();
	return { ok: true, failedStep: null, steps, commit: checkoutState().commit, error: null };
}

/** The home the update runs from — exposed so the route can name the folder in its refusal. */
export const updateHome = () => env.home;
