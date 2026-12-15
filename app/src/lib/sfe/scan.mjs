// ——— The SFE composition scanner (the `sfe` CLI's engine) ———
// Pure, dependency-free and fast: walks a project folder, reads text files up to a hard budget
// (a few seconds), and maps the project's composition of Surfaces, Core Features and Entities.
// Deterministic — no LLM, no network — so the same folder + same files give the same map.
//
// Vocabulary follows CONTEXT.md: a Surface is a user-facing area (route, screen, CLI), a Core
// Feature is a capability (feature module / route area) that spans Surfaces and builds on
// Entities, and an Entity is a named thing the project manages (SQL table, Prisma model, domain
// type). Output: `.monster/sfe.json` in the project folder (SFE_MAP_REL).

import fs from 'node:fs';
import path from 'node:path';

export const SFE_MAP_REL = '.monster/sfe.json';
export const SFE_MAP_VERSION = 1;

const SKIP_DIRS = new Set([
	'node_modules',
	'.git',
	'.svn',
	'.hg',
	'dist',
	'build',
	'out',
	'coverage',
	'.svelte-kit',
	'.next',
	'.nuxt',
	'.output',
	'.turbo',
	'.cache',
	'.vercel',
	'.monster',
	'.pi',
	'vendor',
	'.venv',
	'venv',
	'__pycache__',
	'tmp',
	'temp',
	'target'
]);

const SKIP_FILES = new Set([
	'package-lock.json',
	'pnpm-lock.yaml',
	'yarn.lock',
	'bun.lockb',
	'composer.lock',
	'Cargo.lock'
]);

const TEXT_EXT = new Set([
	'.ts',
	'.tsx',
	'.js',
	'.jsx',
	'.mjs',
	'.cjs',
	'.svelte',
	'.vue',
	'.astro',
	'.py',
	'.go',
	'.rs',
	'.rb',
	'.php',
	'.java',
	'.kt',
	'.sql',
	'.prisma',
	'.json',
	'.html',
	'.md'
]);

const CODE_EXT = new Set([
	'.ts',
	'.tsx',
	'.js',
	'.jsx',
	'.mjs',
	'.cjs',
	'.svelte',
	'.vue',
	'.astro',
	'.py',
	'.go',
	'.rs',
	'.rb',
	'.php',
	'.java',
	'.kt'
]);

const MAX_FILES = 4000;
const MAX_FILE_BYTES = 256 * 1024;
const TIME_BUDGET_MS = 6000;
const MAX_SURFACES = 40;
const MAX_FEATURES = 50;
const MAX_ENTITIES = 80;

const ENTITY_SUFFIX_SKIP =
	/(?:Props|Params|Options|Config|Settings|State|Context|Event|Handler|Error|Result|Request|Response|Payload|Row|Ref|Key|Map|List|Cursor|Input|Output|Deps|Like|Callback|Fn|Args|Shape|Spec|Brief|Card|Chip|Panel|Modal|Drawer)$/;
const ENTITY_NAMES_SKIP = new Set([
	'JSON',
	'Promise',
	'Array',
	'Record',
	'Date',
	'Object',
	'String',
	'Number',
	'Boolean',
	'Response',
	'Request',
	'Result',
	'Error',
	'Settings',
	'DefaultResourceLoader',
	'SettingsManager',
	'ModelRuntime',
	'SessionManager',
	'AgentSession',
	'ToolDefinition',
	'SvelteKit'
]);

const GENERIC_MODULES = new Set([
	'index',
	'types',
	'type',
	'validation',
	'utils',
	'util',
	'helpers',
	'helper',
	'constants',
	'config',
	'db',
	'database',
	'testing',
	'test',
	'seed',
	'env',
	'http',
	'error'
]);

const MODULE_DIRS =
	/(?:^|\/)(?:src\/lib\/server|src\/server|src\/lib\/core|src\/core|src\/lib\/services|src\/services|src\/lib\/features|server|services|core)\/([^/]+)\.(?:ts|js|mjs|cjs)$/;

const TYPE_FILE =
	/(?:^|\/)(?:types?|models?|entities|entity|domain|schemas?|store|stores|db|database)(?:\.[cm]?[jt]sx?|\/)/i;

/** Absolute path of a project's composition map. */
export function sfeMapPath(projectPath) {
	return path.join(path.resolve(projectPath), ...SFE_MAP_REL.split('/'));
}

/** Read the map file; null when absent, unreadable, invalid JSON or an unknown version. */
export function readSfeMap(projectPath) {
	try {
		const parsed = JSON.parse(fs.readFileSync(sfeMapPath(projectPath), 'utf8'));
		if (!parsed || typeof parsed !== 'object' || parsed.version !== SFE_MAP_VERSION || !Array.isArray(parsed.nodes)) {
			return null;
		}
		if (!Array.isArray(parsed.links)) parsed.links = [];
		return parsed;
	} catch {
		return null;
	}
}

/** Write the map atomically (temp file + rename) so a reader never sees a half file. */
export function writeSfeMap(projectPath, map) {
	const file = sfeMapPath(projectPath);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	const tmp = `${file}.${process.pid}.tmp`;
	fs.writeFileSync(tmp, JSON.stringify(map, null, 2) + '\n', 'utf8');
	fs.renameSync(tmp, file);
	return file;
}

const slugify = (s) =>
	String(s)
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '') || 'node';

const titleCase = (s) =>
	String(s)
		.replace(/[-_]+/g, ' ')
		.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/\b\w/g, (c) => c.toUpperCase());

function singularize(word) {
	if (word.length > 3 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
	if (word.length > 3 && /(ses|xes|zes|ches|shes)$/.test(word)) return word.slice(0, -2);
	if (word.length > 3 && word.endsWith('s') && !/(ss|us|is|os)$/.test(word)) return word.slice(0, -1);
	return word;
}

function isTestPath(rel) {
	return /(?:^|\/)(?:__tests__|tests?|e2e)\/|\.(?:test|spec)\.[a-z]+$|\.stories\.[a-z]+$/i.test(rel);
}

function displayNameForRoute(route) {
	if (route === '/') return 'Home';
	const segs = route.split('/').filter(Boolean);
	const parts = segs.map((seg) => {
		if (seg.startsWith(':')) {
			// a dynamic segment is the detail view of its parent: /work/:publicId -> "Work detail"
			return 'detail';
		}
		return titleCase(seg);
	});
	if (parts.length > 1 && parts[parts.length - 1] === 'detail') {
		const parent = parts[parts.length - 2].replace(/s$/, '');
		return `${parent} detail`;
	}
	return parts.join(' / ');
}

function routePathFromSegments(segs) {
	const out = [];
	for (const raw of segs) {
		if (!raw) continue;
		if (raw.startsWith('(') && raw.endsWith(')')) continue; // route groups do not appear in the URL
		if (raw.startsWith('@')) continue;
		if (raw.startsWith('[')) {
			const inner = raw.slice(raw.startsWith('[...') ? 4 : 1, -1);
			out.push(`:${inner || 'param'}`);
		} else {
			out.push(raw);
		}
	}
	return '/' + out.join('/');
}

function addNode(nodes, seen, node) {
	if (seen.has(node.id)) return false;
	seen.add(node.id);
	nodes.push(node);
	return true;
}

function unique(arr) {
	return [...new Set(arr.filter(Boolean))];
}

function escapeRegex(s) {
	return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWord(text, word) {
	if (!text || !word) return false;
	const re = new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(word)}(?![A-Za-z0-9_])`);
	return re.test(text);
}

// ——— walking ———

function walk(root, maxMs, startedAt, out) {
	const stack = [''];
	let truncated = false;
	while (stack.length > 0) {
		if (Date.now() - startedAt > maxMs) {
			truncated = true;
			break;
		}
		const relDir = stack.pop();
		const absDir = path.join(root, relDir);
		let entries;
		try {
			entries = fs.readdirSync(absDir, { withFileTypes: true });
		} catch {
			continue;
		}
		entries.sort((a, b) => a.name.localeCompare(b.name));
		for (const entry of entries) {
			if (Date.now() - startedAt > maxMs) {
				truncated = true;
				break;
			}
			const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
			if (entry.isDirectory()) {
				if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
				if (rel.split('/').length > 9) continue;
				stack.push(rel);
				continue;
			}
			if (!entry.isFile()) continue;
			if (SKIP_FILES.has(entry.name)) continue;
			if (out.length >= MAX_FILES) {
				truncated = true;
				break;
			}
			const ext = path.extname(entry.name).toLowerCase();
			if (!TEXT_EXT.has(ext)) continue;
			const abs = path.join(root, rel);
			let size = 0;
			try {
				size = fs.statSync(abs).size;
			} catch {
				continue;
			}
			if (size > MAX_FILE_BYTES) continue;
			let text = '';
			if (CODE_EXT.has(ext) || ext === '.sql' || ext === '.prisma' || ext === '.json') {
				try {
					text = fs.readFileSync(abs, 'utf8');
				} catch {
					text = '';
				}
			}
			out.push({ rel, abs, ext, text, test: isTestPath(rel) });
		}
		if (truncated) break;
	}
	return truncated;
}

// ——— the scan ———

/**
 * Scan a project folder on demand. Returns the map object (pure — does not write the file).
 * @param {string} projectPath
 * @param {{ timeBudgetMs?: number, maxMs?: number }} [opts]
 */
export function scanProject(projectPath, opts = {}) {
	const startedAt = Date.now();
	const root = path.resolve(projectPath);
	const maxMs = opts.timeBudgetMs ?? opts.maxMs ?? TIME_BUDGET_MS;
	const projectName = path.basename(root) || 'project';
	const files = [];
	let truncated = walk(root, maxMs, startedAt, files);

	if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
		throw new Error(`not a directory: ${root}`);
	}

	const pkgFile = files.find((f) => f.rel === 'package.json');
	let pkg = null;
	if (pkgFile?.text) {
		try {
			pkg = JSON.parse(pkgFile.text);
		} catch {
			pkg = null;
		}
	}

	// ——— Surfaces ———

	const surfaces = [];
	const surfaceSeen = new Set();
	/** surfaceId -> project-relative files it was read from */
	const surfaceFiles = new Map();
	const routeSources = new Map(); // route path -> { name, paths[] }

	const addRouteSurface = (rawRoute, rel, kind = 'route') => {
		let route = rawRoute.split('?')[0].split('#')[0] || '/';
		if (!route.startsWith('/')) route = `/${route}`;
		if (route.length > 1 && route.endsWith('/')) route = route.slice(0, -1);
		route = route.replace(/\/\*/g, '/:rest');
		if (/^\/api(\/|$)/.test(route)) return;
		if (routeSources.has(route)) {
			routeSources.get(route).paths.push(rel);
			return;
		}
		routeSources.set(route, { name: displayNameForRoute(route), paths: [rel], kind });
	};

	for (const f of files) {
		const rel = f.rel;
		// SvelteKit: src/routes/**/+page.svelte
		const sk = /(?:^|\/)src\/routes\/(.*)\/\+page\.[a-z]+$/i.exec(rel);
		if (sk) {
			const segs = sk[1].split('/');
			addRouteSurface(routePathFromSegments(segs), rel, 'page');
			continue;
		}
		if (/\+page\.[a-z]+$/i.test(rel) && /(?:^|\/)routes\//.test(rel)) {
			const afterRoutes = rel.replace(/^.*?(?:^|\/)routes\//, '');
			const segs = afterRoutes.split('/').slice(0, -1);
			addRouteSurface(routePathFromSegments(segs), rel, 'page');
			continue;
		}
		// Next.js: pages/*.tsx, app/**/page.tsx
		const nextPage = /(?:^|\/)pages\/(.+)\.[cm]?[jt]sx?$/i.exec(rel);
		if (nextPage && !/(?:^|\/)_(?:app|document|error)\b|\/api\//.test(nextPage[1])) {
			addRouteSurface('/' + nextPage[1].replace(/\/index$/, ''), rel, 'page');
			continue;
		}
		const nextApp = /(?:^|\/)app\/(.+)\/page\.[cm]?[jt]sx?$/i.exec(rel);
		if (nextApp) {
			addRouteSurface(routePathFromSegments(nextApp[1].split('/')), rel, 'page');
			continue;
		}
		// Vue / Astro pages
		const pagesFile = /(?:^|\/)(?:src\/)?pages\/(.+)\.(?:vue|astro)$/i.exec(rel);
		if (pagesFile) {
			addRouteSurface('/' + pagesFile[1].replace(/\/index$/, ''), rel, 'page');
			continue;
		}
		// Astro app pages under src/pages covered above; plain HTML pages (few, top level / public)
		if (f.ext === '.html' && !/(?:^|\/)(?:docs?|examples?|fixtures?|coverage|test)\//.test(rel)) {
			const base = path.basename(rel);
			if (base === 'index.html') addRouteSurface('/', rel, 'page');
			else if (rel.split('/').length <= 2) addRouteSurface('/' + base.replace(/\.html$/i, ''), rel, 'page');
			continue;
		}
		// Router definitions (react-router / vue-router / svelte): path: '/x'
		if (CODE_EXT.has(f.ext) && /(?:router|routes?)\b/i.test(path.basename(rel))) {
			for (const m of f.text.matchAll(/\bpath\s*:\s*['"`]([^'"`]+)['"`]/g)) {
				const p = m[1];
				if (!p || p === '*' || p.includes('${') || p.startsWith('http')) continue;
				addRouteSurface(p, rel, 'route');
			}
		}
	}

	// CLI surfaces: package.json bin + command declarations + cli folders.
	const cliNames = new Map(); // name -> paths[]
	if (pkg && pkg.bin) {
		if (typeof pkg.bin === 'string') {
			cliNames.set(pkg.name || 'cli', [String(pkg.bin)]);
		} else if (typeof pkg.bin === 'object') {
			for (const [name, target] of Object.entries(pkg.bin)) {
				cliNames.set(name, [String(target)]);
			}
		}
	}
	for (const f of files) {
		if (!CODE_EXT.has(f.ext) || f.test) continue;
		const isCliFile = /(?:^|\/)(?:cli|cmd)\//.test(f.rel) || /(?:^|\/)bin\//.test(f.rel);
		if (isCliFile) {
			const base = path.basename(f.rel).replace(/\.[a-z]+$/i, '');
			if (!cliNames.has(base)) cliNames.set(base, [f.rel]);
		}
		for (const m of f.text.matchAll(/\.(?:command|addCommand)\(\s*['"`]([a-z0-9][\w:-]{0,40})['"`]/g)) {
			const name = m[1];
			if (!cliNames.has(name)) cliNames.set(name, [f.rel]);
			else cliNames.get(name).push(f.rel);
		}
	}

	for (const [route, info] of routeSources) {
		if (surfaces.length >= MAX_SURFACES) break;
		const id = `surface:${slugify(route === '/' ? 'home' : route)}`;
		if (
			addNode(surfaces, surfaceSeen, {
				id,
				kind: 'surface',
				name: info.name,
				summary: `${info.kind === 'page' ? 'Page' : 'Screen'} at ${route}`,
				paths: unique(info.paths).slice(0, 6)
			})
		) {
			surfaceFiles.set(id, unique(info.paths));
		}
	}
	for (const [name, paths] of cliNames) {
		if (surfaces.length >= MAX_SURFACES) break;
		const id = `surface:cli-${slugify(name)}`;
		if (
			addNode(surfaces, surfaceSeen, {
				id,
				kind: 'surface',
				name: `CLI: ${name}`,
				summary: `Command-line surface "${name}"`,
				paths: unique(paths).slice(0, 4)
			})
		) {
			surfaceFiles.set(id, unique(paths));
		}
	}
	// Fallbacks: an app shell when no routes/CLI were detected.
	if (surfaces.length === 0 && files.length > 0) {
		const entry = files.find(
			(f) => /^(?:src\/)?(?:main|index|app)\.[a-z]+$/i.test(f.rel) || /(?:^|\/)src\/App\.[a-z]+$/i.test(f.rel)
		);
		const paths = entry ? [entry.rel] : [files[0].rel];
		addNode(surfaces, surfaceSeen, {
			id: 'surface:app',
			kind: 'surface',
			name: pkg?.name ? titleCase(String(pkg.name)) : titleCase(projectName),
			summary: 'Project entry (no UI routes detected)',
			paths
		});
		surfaceFiles.set('surface:app', paths);
	}

	// ——— Entities ———

	const entities = [];
	const entitySeen = new Set();
	const entityNameSeen = new Map(); // lowercased name -> id

	const addEntity = (rawName, rel, source) => {
		const name = titleCase(singularize(String(rawName).replace(/[-_]+/g, ' ')));
		if (!name || name.length < 3) return null;
		const key = name.toLowerCase();
		if (entityNameSeen.has(key)) {
			const existing = entities.find((e) => e.id === entityNameSeen.get(key));
			if (existing && rel && !existing.paths.includes(rel)) existing.paths.push(rel);
			return entityNameSeen.get(key);
		}
		const id = `entity:${slugify(name)}`;
		if (entities.length >= MAX_ENTITIES) return null;
		const node = {
			id,
			kind: 'entity',
			name,
			summary: source,
			paths: rel ? [rel] : []
		};
		entitySeen.add(id);
		entityNameSeen.set(key, id);
		entities.push(node);
		return id;
	};

	// SQL tables (CREATE TABLE) anywhere in text files — the strongest entity signal.
	const sqlWordCounts = new Map();
	for (const f of files) {
		if (!f.text || f.test) continue;
		if (!/CREATE\s+TABLE/i.test(f.text) && !/\bmodel\s+[A-Z]/.test(f.text)) continue;
		for (const m of f.text.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`[]?([A-Za-z_][\w]*)["`\]]?/gi)) {
			const raw = m[1];
			if (/^sqlite_/i.test(raw) || /_v\d+$/i.test(raw) || /_tmp$/i.test(raw) || /_new$/i.test(raw)) continue;
			const name = titleCase(singularize(raw.replace(/_/g, ' ')));
			sqlWordCounts.set(name, (sqlWordCounts.get(name) || 0) + 1);
			addEntity(name, f.rel, 'Table');
		}
		for (const m of f.text.matchAll(/\bmodel\s+([A-Z][A-Za-z0-9_]*)\s*\{/g)) {
			addEntity(m[1], f.rel, 'Model');
		}
	}

	// Domain types / zod schemas / classes from types-like files.
	const typeCandidates = new Map(); // name -> { paths: string[], rels: string[] }
	for (const f of files) {
		if (f.test || !f.text) continue;
		if (!TYPE_FILE.test(f.rel) && !/(?:^|\/)(?:types?|models?|schema)\.[cm]?[jt]s$/i.test(f.rel)) continue;
		const addType = (rawName) => {
			if (!rawName || rawName.length < 3 || rawName.length > 60) return;
			if (ENTITY_NAMES_SKIP.has(rawName)) return;
			if (ENTITY_SUFFIX_SKIP.test(rawName)) return;
			if (!/^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/.test(rawName)) return;
			const rec = typeCandidates.get(rawName) || { paths: [], rels: [] };
			if (!rec.paths.includes(f.rel)) rec.paths.push(f.rel);
			typeCandidates.set(rawName, rec);
		};
		for (const m of f.text.matchAll(/\bexport\s+(?:interface|type|class)\s+([A-Z][A-Za-z0-9_]*)\b/g)) addType(m[1]);
		for (const m of f.text.matchAll(/\bexport\s+(?:const|let)\s+([A-Z][A-Za-z0-9_]*)\s*=\s*z\.(?:object|enum)\b/g))
			addType(m[1]);
	}
	// Keep types that are actually referenced in at least 2 non-test files (real domain concepts).
	const nonTestTexts = files.filter((f) => f.text && !f.test);
	for (const [name, rec] of typeCandidates) {
		if (sqlWordCounts.has(name)) continue; // already an entity from its table
		const refFiles = nonTestTexts.filter((f) => hasWord(f.text, name)).length;
		if (refFiles < 2) continue;
		addEntity(name, rec.paths[0], `Type · referenced in ${refFiles} files`);
		if (rec.paths.length > 1) {
			const e = entities.find((n) => n.id === entityNameSeen.get(name.toLowerCase()));
			if (e) e.paths = unique([...e.paths, ...rec.paths]).slice(0, 5);
		}
	}
	// A tiny project with types but no cross-file references still deserves its entities.
	if (entities.length === 0 && typeCandidates.size > 0) {
		for (const [name, rec] of [...typeCandidates.entries()].slice(0, 12)) {
			addEntity(name, rec.paths[0], 'Type');
		}
	}

	// ——— Core features ———

	const features = [];
	const featureSeen = new Set();
	const featureBySlug = new Map();
	const featureLinks = new Map(); // featureId -> { surfaces:Set, entities:Set, paths:Set }
	const surfaceEntities = new Map(); // surfaceId -> Set<entityId>

	const ensureFeature = (rawName, summary, paths) => {
		const slug = slugify(rawName);
		const existingId = featureBySlug.get(slug);
		if (existingId) {
			const rec = featureLinks.get(existingId);
			if (rec) for (const p of paths) rec.paths.add(p);
			return existingId;
		}
		if (features.length >= MAX_FEATURES) return null;
		const name = titleCase(rawName);
		const id = `feature:${slug}`;
		if (!addNode(features, featureSeen, { id, kind: 'feature', name, summary, paths: unique(paths).slice(0, 6) })) {
			return featureBySlug.get(slug) ?? null;
		}
		featureBySlug.set(slug, id);
		featureLinks.set(id, { surfaces: new Set(), entities: new Set(), paths: new Set(paths) });
		return id;
	};

	const entityNodes = entities.filter((e) => e.kind === 'entity');
	const entitiesReferencedIn = (texts) => {
		const found = new Set();
		for (const e of entityNodes) {
			// entity name like "Work item" -> match the underlying identifiers too (work item / work_item / WorkItem)
			const tokens = e.name.split(/\s+/).filter(Boolean);
			const pascal = tokens.map((t) => t[0].toUpperCase() + t.slice(1)).join('');
			const snake = tokens.map((t) => t.toLowerCase()).join('_');
			for (const text of texts) {
				if (!text) continue;
				if (
					hasWord(text, e.name) ||
					hasWord(text, pascal) ||
					hasWord(text, snake) ||
					hasWord(text, e.name.toLowerCase())
				) {
					found.add(e.id);
					break;
				}
			}
		}
		return found;
	};

	// 1) Route-area features: every surface's top-level area is a capability that spans its surfaces.
	for (const s of surfaces) {
		const area =
			s.id === 'surface:home'
				? 'home'
				: s.id.startsWith('surface:cli-')
					? 'cli'
					: (s.summary.match(/at\s+(\/[^\s]*)/)?.[1] ?? '/' + s.name).split('/').filter(Boolean)[0] || 'home';
		const rawName =
			area === 'home' ? 'Home' : area === 'cli' ? 'CLI' : titleCase(decodeURIComponent(area.replace(/^:/, '')));
		const fid = ensureFeature(rawName, `Route area "${rawName}"`, s.paths);
		if (!fid) continue;
		const rec = featureLinks.get(fid);
		rec.surfaces.add(s.id);
		for (const p of s.paths) rec.paths.add(p);
		const texts = s.paths.map((p) => files.find((f) => f.rel === p)?.text || '');
		const ents = entitiesReferencedIn(texts);
		for (const e of ents) {
			rec.entities.add(e);
			if (!surfaceEntities.has(s.id)) surfaceEntities.set(s.id, new Set());
			surfaceEntities.get(s.id).add(e);
		}
	}

	// 2) Feature modules (server/lib modules): one capability per module file, linked to the
	//    entities it touches and the surfaces whose files import/reference it.
	const statsSafeSkip = (base) => /^\d|^(?:run)-/.test(base);
	const moduleFiles = files.filter((f) => {
		if (f.test || !f.text) return false;
		const m = MODULE_DIRS.exec(f.rel);
		if (!m) return false;
		const base = m[1];
		if (GENERIC_MODULES.has(base.toLowerCase())) return false;
		if (statsSafeSkip(base)) return false;
		return true;
	});
	const surfaceTextByFile = new Map(files.map((f) => [f.rel, f.text]));
	for (const f of moduleFiles) {
		const m = MODULE_DIRS.exec(f.rel);
		if (!m) continue;
		const base = m[1];
		const name = titleCase(base);
		const fid = ensureFeature(name, `Module ${f.rel}`, [f.rel]);
		if (!fid) continue;
		const rec = featureLinks.get(fid);
		rec.paths.add(f.rel);
		for (const e of entitiesReferencedIn([f.text])) rec.entities.add(e);
		// Which surfaces reference this module (import path or basename mention)?
		const baseLower = base.toLowerCase();
		for (const s of surfaces) {
			for (const p of s.paths) {
				const text = surfaceTextByFile.get(p) || '';
				if (
					text.includes(`/${base}`) ||
					text.includes(`${base}.`) ||
					text.includes(`lib/server/${base}`) ||
					hasWord(text, base) ||
					hasWord(text, baseLower)
				) {
					rec.surfaces.add(s.id);
					const ents = entitiesReferencedIn([text]);
					if (!surfaceEntities.has(s.id)) surfaceEntities.set(s.id, new Set());
					for (const e of ents) surfaceEntities.get(s.id).add(e);
					break;
				}
			}
		}
	}

	// If still no features but surfaces exist, one spanning "Core" feature keeps the graph connected.
	if (features.length === 0 && surfaces.length > 0) {
		const fid = ensureFeature(
			'Core',
			'Project capability spanning the detected surfaces',
			surfaces.flatMap((s) => s.paths)
		);
		if (fid)
			for (const s of surfaces) {
				featureLinks.get(fid).surfaces.add(s.id);
				const ents = entitiesReferencedIn(s.paths.map((p) => surfaceTextByFile.get(p) || ''));
				for (const e of ents) featureLinks.get(fid).entities.add(e);
			}
	}

	// ——— Links ———

	const links = [];
	const linkSeen = new Set();
	const addLink = (from, to, kind) => {
		const key = `${from}|${to}|${kind}`;
		if (linkSeen.has(key)) return;
		linkSeen.add(key);
		links.push({ from, to, kind });
	};
	for (const fid of featureSeen) {
		const rec = featureLinks.get(fid);
		if (!rec) continue;
		for (const sid of rec.surfaces) addLink(fid, sid, 'spans');
		for (const eid of rec.entities) addLink(fid, eid, 'builds-on');
	}
	for (const [sid, ents] of surfaceEntities) {
		for (const eid of ents) addLink(sid, eid, 'exposes');
	}

	// ——— assemble ———

	const allNodes = [...surfaces, ...features, ...entities].map((n) => ({
		id: n.id,
		kind: n.kind,
		name: n.name,
		summary: n.summary || '',
		paths: unique(n.paths || []).slice(0, 6)
	}));
	const nodeIds = new Set(allNodes.map((n) => n.id));
	const validLinks = links.filter((l) => nodeIds.has(l.from) && nodeIds.has(l.to));

	const durationMs = Date.now() - startedAt;
	return {
		version: SFE_MAP_VERSION,
		generatedAt: new Date().toISOString(),
		durationMs,
		projectName,
		projectPath: root.replace(/\\/g, '/'),
		nodes: allNodes,
		links: validLinks,
		stats: {
			surfaces: surfaces.length,
			features: features.length,
			entities: entities.length,
			filesScanned: files.length,
			truncated
		}
	};
}
