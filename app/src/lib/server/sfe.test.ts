import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
	SFE_FRESH_MS,
	assignSfeFromMap,
	assignSfeForProject,
	describeSfe,
	ensureSfeMap,
	manualSfeAssignment,
	parseSfeAssignment,
	readSfeMapSafe,
	scanProjectSfe,
	sfeSummary
} from '$lib/server/sfe';
import { readSfeMap, scanProject, sfeMapPath, SFE_MAP_REL } from '$lib/sfe/scan.mjs';
import { acceptIntake } from '$lib/server/intake';
import { registerProject } from '$lib/server/projects';
import { getWorkItemByPublicId } from '$lib/server/workitems';
import { isSfeToolEnabled, isToolEnabled, listTools, setToolEnabled } from '$lib/server/tools';
import { freshDb } from '$lib/server/testing';
import type { SfeMap } from '$lib/types';

// A tiny project with a SvelteKit route tree, one server module, one table and one domain type —
// the smallest folder the SFE scanner should map into Surfaces, Core Features and Entities.
function fixtureProject(): string {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-sfe-'));
	const write = (rel: string, content: string) => {
		const file = path.join(dir, ...rel.split('/'));
		fs.mkdirSync(path.dirname(file), { recursive: true });
		fs.writeFileSync(file, content, 'utf8');
	};
	write('package.json', JSON.stringify({ name: 'sfe-fixture', bin: { 'sfe-fixture': 'bin/cli.js' }, type: 'module' }));
	write('bin/cli.js', "program.command('scan').description('scan the thing');\n");
	write('src/routes/+page.svelte', '<h1>Home</h1>\n<p>Welcome</p>\n');
	write(
		'src/routes/inbox/+page.svelte',
		"<script>\nimport type { WorkItem } from '$lib/types';\nimport { acceptIntake } from '$lib/server/intake';\nconst items: WorkItem[] = [];\n</script>\n<h1>Inbox</h1>\n"
	);
	write(
		'src/routes/inbox/new/+page.svelte',
		"<script>\nimport { acceptIntake } from '$lib/server/intake';\n</script>\n<h1>New item</h1>\n"
	);
	write(
		'src/lib/server/db.ts',
		"const SQL = 'CREATE TABLE work_items (id INTEGER PRIMARY KEY, title TEXT); CREATE TABLE projects (id INTEGER PRIMARY KEY, name TEXT);';\nexport const sql = SQL;\n"
	);
	write(
		'src/lib/types.ts',
		'export interface WorkItem { id: number; title: string }\nexport interface Project { id: number; name: string }\n'
	);
	write(
		'src/lib/server/intake.ts',
		"import type { WorkItem } from '../types';\nexport function acceptIntake(title: string): WorkItem {\n\treturn { id: 1, title };\n}\n"
	);
	return dir;
}

function registered(d: import('node:sqlite').DatabaseSync, dir: string): void {
	const r = registerProject({ name: path.basename(dir), path: dir }, d);
	if (!r.ok) throw new Error(r.error);
}

describe('the SFE scanner', () => {
	it('maps a project into surfaces, core features, entities and typed links — fast', () => {
		const dir = fixtureProject();
		const started = Date.now();
		const map = scanProject(dir);
		const elapsed = Date.now() - started;
		expect(elapsed).toBeLessThan(5000);
		expect(map.version).toBe(1);
		expect(map.projectPath).toBe(dir.replace(/\\/g, '/'));
		expect(map.stats.truncated).toBe(false);

		const names = (kind: string) => map.nodes.filter((n) => n.kind === kind).map((n) => n.name);
		expect(names('surface')).toEqual(expect.arrayContaining(['Home', 'Inbox', 'Inbox / New', 'CLI: sfe-fixture']));
		expect(names('feature')).toEqual(expect.arrayContaining(['Inbox', 'Intake']));
		expect(names('entity')).toEqual(expect.arrayContaining(['Work Item', 'Project']));

		const id = (kind: string, name: string) => map.nodes.find((n) => n.kind === kind && n.name === name)?.id;
		expect(map.links).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ from: id('feature', 'Inbox'), to: id('surface', 'Inbox'), kind: 'spans' }),
				expect.objectContaining({ from: id('feature', 'Intake'), to: id('surface', 'Inbox'), kind: 'spans' }),
				expect.objectContaining({ from: id('feature', 'Intake'), to: id('entity', 'Work Item'), kind: 'builds-on' }),
				expect.objectContaining({ from: id('surface', 'Inbox'), to: id('entity', 'Work Item'), kind: 'exposes' })
			])
		);
		expect(map.stats.surfaces).toBe(names('surface').length);
		expect(map.stats.features).toBe(names('feature').length);
		expect(map.stats.entities).toBe(names('entity').length);
	});

	it('handles an empty folder without throwing (a project fallback node, not invented routes)', () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-sfe-empty-'));
		const map = scanProject(dir);
		expect(map.nodes).toEqual([]);
		expect(map.stats.filesScanned).toBe(0);
	});

	it('the CLI scans on demand and writes .monster/sfe.json (or --stdout)', () => {
		const dir = fixtureProject();
		const run = spawnSync(process.execPath, ['scripts/sfe.mjs', dir], { encoding: 'utf8' });
		expect(run.status, run.stderr).toBe(0);
		expect(run.stdout).toContain('surfaces');
		expect(run.stdout).toContain(SFE_MAP_REL);
		const map = readSfeMap(dir);
		expect(map).not.toBeNull();
		expect(map!.nodes.some((n) => n.kind === 'surface')).toBe(true);

		const out = spawnSync(process.execPath, ['scripts/sfe.mjs', dir, '--stdout'], { encoding: 'utf8' });
		expect(out.status).toBe(0);
		expect(JSON.parse(out.stdout).version).toBe(1);
	});

	it('writes atomically and reads back the same map; bad/missing files read as null', () => {
		const dir = fixtureProject();
		const map = scanProject(dir);
		const file = scanProjectSfe(dir).file;
		expect(file).toBe(sfeMapPath(dir));
		expect(fs.existsSync(file)).toBe(true);
		expect(readSfeMap(dir)).toMatchObject({ version: 1, stats: map.stats });
		expect(readSfeMapSafe(path.join(dir, 'nope'))).toBeNull();
		fs.writeFileSync(sfeMapPath(dir), '{broken', 'utf8');
		expect(readSfeMap(dir)).toBeNull();
		expect(parseSfeAssignment('{broken')).toBeNull();
	});
});

describe('summary, freshness and ensure', () => {
	it('summarizes missing → exists → stale, and ensure rescans only when stale or forced', () => {
		const dir = fixtureProject();
		const before = sfeSummary(dir);
		expect(before).toMatchObject({ exists: false, generatedAt: null, stale: true, path: SFE_MAP_REL });

		const first = ensureSfeMap(dir);
		expect(first.scanned).toBe(true);
		const after = sfeSummary(dir);
		expect(after.exists).toBe(true);
		expect(after.stale).toBe(false);
		expect(after.surfaces).toBeGreaterThan(0);

		const reused = ensureSfeMap(dir);
		expect(reused.scanned).toBe(false);
		const forced = ensureSfeMap(dir, { force: true });
		expect(forced.scanned).toBe(true);

		const stale = sfeSummary(dir, Date.now() + SFE_FRESH_MS + 1000);
		expect(stale.stale).toBe(true);
	});
});

describe('assignment from the map', () => {
	it('picks the matching surface, core feature and entity from the work text', () => {
		const map = scanProject(fixtureProject());
		const a = assignSfeFromMap(map, {
			title: 'New intake form for the inbox',
			spec: 'The Inbox needs an intake step that creates a work item from the new page.'
		});
		expect(a.source).toBe('tool');
		expect(a.surface?.name).toBe('Inbox');
		expect(a.feature?.name).toBe('Intake');
		expect(a.entity?.name).toBe('Work Item');
		expect(a.reason).toContain('Matched');
		expect(describeSfe(a)).toContain('Inbox');
	});

	it('always yields an assignment when the map has nodes (no keyword overlap → first of each kind)', () => {
		const map = scanProject(fixtureProject());
		const a = assignSfeFromMap(map, { title: 'zzzz qqqq', spec: 'xxxx yyyy' });
		expect(a.surface).not.toBeNull();
		expect(a.feature).not.toBeNull();
		expect(a.entity).not.toBeNull();
		expect(a.reason).toContain('No keyword overlap');
	});

	it('an empty map yields null refs instead of throwing', () => {
		const a = assignSfeFromMap({ ...scanProject(fixtureProject()), nodes: [], links: [] } as SfeMap, {
			title: 'anything',
			spec: 'at all'
		});
		expect(a).toMatchObject({ surface: null, feature: null, entity: null, source: 'tool' });
	});

	it('assigns from the project and scans on demand (few seconds)', () => {
		const dir = fixtureProject();
		const out = assignSfeForProject(dir, { title: 'Fix the project record', spec: 'Change the Project entity.' });
		expect(out.scanned).toBe(true);
		expect(out.assignment.surface).not.toBeNull();
		expect(out.assignment.entity?.name).toBe('Project');
		expect(fs.existsSync(sfeMapPath(dir))).toBe(true);
	});

	it('resolves manual fields against the map, or keeps free text when there is no map', () => {
		const dir = fixtureProject();
		scanProjectSfe(dir);
		const fromMap = manualSfeAssignment(dir, { surface: 'inbox', feature: '', entity: 'Work Item' });
		expect(fromMap?.source).toBe('manual');
		expect(fromMap?.surface).toEqual(expect.objectContaining({ name: 'Inbox' }));
		expect(fromMap?.feature).toBeNull();
		expect(fromMap?.entity?.id).toBe('entity:work-item');
		const free = manualSfeAssignment(null, { surface: 'Checkout screen', feature: 'Pay', entity: 'Order' });
		expect(free?.surface?.name).toBe('Checkout screen');
		expect(free?.surface?.id).toBe('surface:checkout-screen');
		expect(manualSfeAssignment(null, {})).toBeNull();
	});
});

describe('the Tools toggle', () => {
	it('is off by default, toggles, and listTools reports the live state', () => {
		const d = freshDb();
		expect(isSfeToolEnabled(d)).toBe(false);
		expect(isToolEnabled('nope', d)).toBe(false);
		expect(listTools(d)).toEqual([
			expect.objectContaining({
				key: 'sfe',
				kind: 'cli',
				enabled: false,
				command: expect.stringContaining('sfe')
			})
		]);
		setToolEnabled('sfe', true, d);
		expect(isSfeToolEnabled(d)).toBe(true);
		expect(listTools(d)[0].enabled).toBe(true);
		setToolEnabled('sfe', false, d);
		expect(isSfeToolEnabled(d)).toBe(false);
	});
});

describe('intake + SFE', () => {
	const spec = 'The inbox needs an intake step creating a work item on the new page.';

	it('tool off: no auto-assignment; manual SFE fields are kept', () => {
		const d = freshDb();
		const dir = fixtureProject();
		registered(d, dir);
		const plain = acceptIntake({ title: 'Plain item', spec, targetProject: dir }, d);
		expect(plain).toMatchObject({ ok: true, item: { sfe: null } });

		const manual = acceptIntake(
			{
				title: 'Manual item',
				spec,
				targetProject: dir,
				sfe: { surface: 'Inbox', feature: 'Intake', entity: 'Work Item' }
			},
			d
		);
		expect(manual.ok).toBe(true);
		if (!manual.ok) return;
		expect(manual.item.sfe).toMatchObject({
			source: 'manual',
			surface: { name: 'Inbox' },
			feature: { name: 'Intake' },
			entity: { name: 'Work Item' }
		});
		expect(getWorkItemByPublicId(manual.item.publicId, d)?.sfe?.source).toBe('manual');
	});

	it('tool on: always assigns from the project map (scanning on demand) and overrides manual', () => {
		const d = freshDb();
		const dir = fixtureProject();
		registered(d, dir);
		setToolEnabled('sfe', true, d);
		const out = acceptIntake(
			{
				title: 'New intake form for the inbox',
				spec: 'The Inbox needs an intake step that creates a work item from the new page.',
				targetProject: dir,
				sfe: { surface: 'Manual surface', feature: null, entity: null }
			},
			d
		);
		expect(out.ok).toBe(true);
		if (!out.ok) return;
		expect(out.item.sfe).toMatchObject({
			source: 'tool',
			surface: { name: 'Inbox' },
			feature: { name: 'Intake' },
			entity: { name: 'Work Item' }
		});
		expect(fs.existsSync(sfeMapPath(dir))).toBe(true);
		// persisted on the row
		const row = getWorkItemByPublicId(out.item.publicId, d);
		expect(row?.sfe?.source).toBe('tool');
	});

	it('tool on but no target project: no assignment yet (the classifier can assign later)', () => {
		const d = freshDb();
		setToolEnabled('sfe', true, d);
		const out = acceptIntake({ title: 'Homeless item', spec }, d);
		expect(out).toMatchObject({ ok: true, item: { sfe: null } });
	});
});
