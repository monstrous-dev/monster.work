import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { confirmClassification, createWorkItem, getWorkItemByPublicId } from '$lib/server/workitems';
import { rememberProposal } from '$lib/server/proposals';
import { freshDb } from '$lib/server/testing';
import {
	getWorkTypeSettings,
	keyForSlug,
	listWorkTypes,
	saveWorkTypeSettings,
	slugFor
} from '$lib/server/work-types';

// Work types: the per-type control surface. Defaults are honest (leave-local, auto everything);
// saves round-trip through the settings table.

let HOME = '';
let TMP = '';

beforeEach(() => {
	HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-wt-'));
	TMP = HOME;
	vi.clearAllMocks();
});

afterEach(() => {
	fs.rmSync(TMP, { recursive: true, force: true });
});

describe('work type identities', () => {
	it('four types, stable slugs (bugfix says bug-fix)', () => {
		const types = listWorkTypes(freshDb());
		expect(types.map((t) => t.slug).sort()).toEqual(['bug-fix', 'chore', 'default', 'feature']);
		expect(slugFor('bugfix')).toBe('bug-fix');
		expect(slugFor('feature')).toBe('feature');
		expect(keyForSlug('bug-fix')).toBe('bugfix');
		expect(keyForSlug('nope')).toBeNull();
	});

	it('defaults are honest: leave-local delivery, auto-run, auto-confirm', () => {
		const types = listWorkTypes(freshDb());
		for (const t of types) {
			expect(t.settings).toMatchObject({ deliveryLevel: 'leave-local', autoRun: true, autoConfirm: true });
			expect(t.items).toBe(0);
		}
	});
});

describe('work type settings', () => {
	it('saves and reads back a delivery default', () => {
		const d = freshDb();
		const out = saveWorkTypeSettings('bugfix', { deliveryLevel: 'push' }, d);
		expect(out.ok).toBe(true);
		expect(getWorkTypeSettings('bugfix', d).deliveryLevel).toBe('push');
		// other types untouched
		expect(getWorkTypeSettings('feature', d).deliveryLevel).toBe('leave-local');
	});

	it('rejects an unknown delivery level', () => {
		const d = freshDb();
		const out = saveWorkTypeSettings('bugfix', { deliveryLevel: 'ship' }, d);
		expect(out).toMatchObject({ ok: false, status: 400 });
	});

	it('every type inherits the model by default', () => {
		const d = freshDb();
		for (const t of listWorkTypes(d)) expect(t.settings.model).toBeNull();
	});

	it('saves and reads back a pi model, and null is the inherit option', () => {
		const d = freshDb();
		const out = saveWorkTypeSettings('chore', { model: 'zai/glm-5.3-flash' }, d);
		expect(out.ok).toBe(true);
		expect(getWorkTypeSettings('chore', d).model).toBe('zai/glm-5.3-flash');
		// clearing is a write, not an absence: the "Default (…)" option saves null and inherits again
		const cleared = saveWorkTypeSettings('chore', { model: null }, d);
		expect(cleared.ok).toBe(true);
		expect(getWorkTypeSettings('chore', d).model).toBeNull();
	});

	it('rejects a model that is not provider/id', () => {
		const d = freshDb();
		expect(saveWorkTypeSettings('chore', { model: 'no-slash' }, d)).toMatchObject({ ok: false, status: 400 });
		expect(saveWorkTypeSettings('chore', { model: '/leading' }, d)).toMatchObject({ ok: false, status: 400 });
		expect(getWorkTypeSettings('chore', d).model).toBeNull(); // the refused patch changed nothing
	});
});

describe('the runtime wiring', () => {
	it('confirmClassification applies the work-type delivery default when the person never chose', () => {
		const d = freshDb();
		saveWorkTypeSettings('bugfix', { deliveryLevel: 'push' }, d);
		const item = createWorkItem({ title: 'Unspecified delivery', spec: 'a spec long enough to pass validation' }, d);
		rememberProposal(item.id, { profile: 'bugfix', targetProject: null, rationale: 'r', error: null });
		const queued = confirmClassification(item.publicId, 'bugfix', null, d);
		expect(queued.deliveryLevel).toBe('push');

		// an explicit choice at intake wins over the work-type default
		saveWorkTypeSettings('feature', { deliveryLevel: 'push' }, d);
		const chosen = createWorkItem(
			{ title: 'Explicit delivery', spec: 'a spec long enough to pass validation', deliveryLevel: 'leave-local' },
			d
		);
		rememberProposal(chosen.id, { profile: 'feature', targetProject: null, rationale: 'r', error: null });
		const queued2 = confirmClassification(chosen.publicId, 'feature', null, d);
		expect(queued2.deliveryLevel).toBe('leave-local');
	});

	it('getWorkItemByPublicId exposes deliverySet so the confirm gate can tell the difference', () => {
		const d = freshDb();
		const chosen = createWorkItem(
			{ title: 'Chose', spec: 'a spec long enough to pass validation', deliveryLevel: 'push' },
			d
		);
		const silent = createWorkItem({ title: 'Silent', spec: 'a spec long enough to pass validation' }, d);
		expect(getWorkItemByPublicId(chosen.publicId, d)?.deliverySet).toBe(true);
		expect(getWorkItemByPublicId(silent.publicId, d)?.deliverySet).toBe(false);
	});
});

// ——— The engine question is settled: every run dispatches pi (the zeroshot engine was removed) ———

describe('legacy settings rows', () => {
	it('a stored row with no engine key reads the defaults, other fields preserved', () => {
		const d = freshDb();
		d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(
			'work-type:bugfix',
			JSON.stringify({ deliveryLevel: 'push', autoRun: false, timeoutMinutes: 30, autoConfirm: false, updatedAt: '2026-12-01T00:00:00.000Z' })
		);
		const bugfix = getWorkTypeSettings('bugfix', d);
		expect(bugfix.deliveryLevel).toBe('push');
		expect(bugfix.timeoutMinutes).toBe(30);
	});

	it('a legacy row that stored an engine key has it stripped — nothing routes on it anymore', () => {
		const d = freshDb();
		d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(
			'work-type:chore',
			JSON.stringify({ engine: 'zeroshot', deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 15, autoConfirm: true, updatedAt: '2026-12-01T00:00:00.000Z' })
		);
		const chore = getWorkTypeSettings('chore', d);
		expect('engine' in chore).toBe(false);
		expect(chore.timeoutMinutes).toBe(15); // everything else survived
		// and a save persists a clean row without the legacy key
		const saved = saveWorkTypeSettings('chore', { autoConfirm: false }, d);
		expect(saved.ok).toBe(true);
		const stored = JSON.parse(d.prepare("SELECT value FROM settings WHERE key = 'work-type:chore'").get()!.value as string) as Record<string, unknown>;
		expect('engine' in stored).toBe(false);
	});

	it('listWorkTypes carries the settings on every card, no engine field anywhere', () => {
		const d = freshDb();
		for (const t of listWorkTypes(d)) {
			expect('engine' in t.settings).toBe(false);
			expect('configSource' in t).toBe(false);
		}
	});
});
