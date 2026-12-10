import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { acceptIntake } from '$lib/server/intake';
import { registerProject } from '$lib/server/projects';
import { boardCounts, getWorkItemByPublicId } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';

const SPEC = 'The login button never submits on Safari 17. Make it submit and verify with a unit test.';
const ok = (over: Record<string, unknown> = {}) => ({ title: 'Fix the login button', spec: SPEC, ...over });

// The registry gates targets: point a test at a folder that really exists, registered first.
function registered(d: import('node:sqlite').DatabaseSync, at?: string): string {
	const dir = at ?? fs.mkdtempSync(path.join(os.tmpdir(), 'mw-intake-'));
	fs.mkdirSync(dir, { recursive: true });
	const r = registerProject({ name: path.basename(dir), path: dir }, d);
	if (!r.ok) throw new Error(r.error);
	return r.project.path;
}

describe('acceptIntake — THE intake contract', () => {
	it('creates a work item in captured with a uuid publicId', () => {
		const d = freshDb();
		const o = acceptIntake(ok(), d);
		expect(o.ok).toBe(true);
		if (!o.ok) return;
		expect(o.item.status).toBe('captured');
		expect(o.item.publicId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
		expect(o.item.runId).toBeNull();
		expect(getWorkItemByPublicId(o.item.publicId, d)).toMatchObject({ title: 'Fix the login button', spec: SPEC });
		expect(boardCounts(d)).toMatchObject({ captured: 1, total: 1, unread: 1 });
	});

	it('refuses a short title and names the field first', () => {
		const o = acceptIntake(ok({ title: 'ab' }), freshDb());
		expect(o).toEqual({ ok: false, error: 'title: title needs at least 3 characters' });
	});

	it('refuses a short spec', () => {
		const o = acceptIntake(ok({ spec: 'too short' }), freshDb());
		expect(o).toEqual({ ok: false, error: 'spec: spec needs at least 10 characters' });
	});

	it('collects every problem at once', () => {
		const o = acceptIntake({ title: '', spec: '' }, freshDb());
		expect(o.ok).toBe(false);
		if (o.ok) return;
		expect(o.error.split('; ')).toHaveLength(2);
	});

	it('refuses empty, non-object and unparseable bodies without throwing', () => {
		for (const body of [undefined, null, 'text', 42, [], '']) {
			expect(acceptIntake(body, freshDb())).toEqual({
				ok: false,
				error: 'body must be JSON matching the intake contract'
			});
		}
	});

	it("accepts chief's rawText as the spec alias and ignores provenance/grill", () => {
		const d = freshDb();
		const dir = registered(d, 'E:/monster.work');
		const o = acceptIntake(
			{
				title: 'Port the thing',
				rawText: SPEC,
				targetProject: dir,
				provenance: 'pi-session',
				grill: false
			},
			d
		);
		expect(o.ok).toBe(true);
		if (!o.ok) return;
		expect(o.item.spec).toBe(SPEC);
		expect(o.item.targetProject).toBe(dir);
		expect('provenance' in o.item).toBe(false);
	});

	it('trims title and targetProject but keeps the spec verbatim; no target -> null', () => {
		const d = freshDb();
		const dir = registered(d);
		const o = acceptIntake(ok({ title: '  Padded  ', spec: `  ${SPEC}\n`, targetProject: '  ' + dir + '  ' }), d);
		expect(o.ok).toBe(true);
		if (!o.ok) return;
		expect(o.item.title).toBe('Padded');
		expect(o.item.targetProject).toBe(dir);
		expect(o.item.spec).toBe(`  ${SPEC}\n`);
		expect(acceptIntake(ok(), d)).toMatchObject({ ok: true, item: { targetProject: null } });
	});

	it('takes a named zeroshot profile, stores it, and leaves it null when none is given', () => {
		const d = freshDb();
		const withProfile = acceptIntake(ok({ profile: 'bugfix' }), d);
		expect(withProfile).toMatchObject({ ok: true, item: { profile: 'bugfix' } });
		expect(acceptIntake(ok({ profile: 'default' }), d)).toMatchObject({ ok: true, item: { profile: 'default' } });
		expect(acceptIntake(ok(), d)).toMatchObject({ ok: true, item: { profile: null } }); // the phase-1 body
	});

	it('files a target by project NAME and stores the registry path', () => {
		const d = freshDb();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-intake-'));
		fs.mkdirSync(dir, { recursive: true });
		const reg = registerProject({ name: 'tinykv', path: dir }, d);
		if (!reg.ok) throw new Error(reg.error);
		const o = acceptIntake(ok({ targetProject: 'tinykv' }), d);
		expect(o.ok).toBe(true);
		if (!o.ok) return;
		// the registry's path is stored, so the board's scoping and a run's cwd work unchanged
		expect(o.item.targetProject).toBe(reg.project.path);
		// same for a differently-cased name
		expect(acceptIntake(ok({ targetProject: 'TinyKV' }), d)).toMatchObject({
			ok: true,
			item: { targetProject: reg.project.path }
		});
	});

	it('refuses an unknown project name with the not-registered error', () => {
		const o = acceptIntake(ok({ targetProject: 'ghost-project' }), freshDb());
		expect(o).toEqual({
			ok: false,
			error: 'project is not registered: ghost-project — register it at /projects first'
		});
	});

	it('refuses a profile outside the fixed set, naming the field', () => {
		const o = acceptIntake(ok({ profile: 'hotfix' }), freshDb());
		expect(o.ok).toBe(false);
		if (o.ok) return;
		expect(o.error).toMatch(/^profile: /);
	});
});
