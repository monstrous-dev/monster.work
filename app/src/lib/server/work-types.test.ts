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
	resetConfigOverride,
	saveConfigOverride,
	saveWorkTypeSettings,
	slugFor
} from '$lib/server/work-types';

// Work types: the per-profile control surface. Defaults are honest (leave-local, auto everything);
// saves round-trip through the settings table; the cluster override is a real file the runner reads.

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
		const types = listWorkTypes(freshDb(), HOME);
		expect(types.map((t) => t.slug).sort()).toEqual(['bug-fix', 'chore', 'default', 'feature']);
		expect(slugFor('bugfix')).toBe('bug-fix');
		expect(slugFor('feature')).toBe('feature');
		expect(keyForSlug('bug-fix')).toBe('bugfix');
		expect(keyForSlug('nope')).toBeNull();
	});

	it('defaults are honest: leave-local delivery, auto-run, auto-confirm, bundled config', () => {
		const types = listWorkTypes(freshDb(), HOME);
		for (const t of types) {
			expect(t.settings).toMatchObject({ deliveryLevel: 'leave-local', autoRun: true, autoConfirm: true });
			expect(t.configSource).toBe('bundled');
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
		for (const t of listWorkTypes(d, HOME)) expect(t.settings.model).toBeNull();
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

describe('the cluster config override', () => {
	it('saves a JSON object as the override and resets to bundled', () => {
		const out = saveConfigOverride('chore', { nodes: [{ key: 'worker' }] }, HOME);
		expect(out).toEqual({ ok: true });
		const file = path.join(HOME, 'profiles', 'chore.json');
		expect(fs.existsSync(file)).toBe(true);
		const types = listWorkTypes(freshDb(), HOME);
		void types;
		expect(resetConfigOverride('chore', HOME)).toEqual({ ok: true });
		expect(fs.existsSync(file)).toBe(false);
	});

	it('refuses a non-object config', () => {
		expect(saveConfigOverride('chore', [1, 2], HOME)).toMatchObject({ ok: false, status: 400 });
		expect(saveConfigOverride('chore', 'nope', HOME)).toMatchObject({ ok: false, status: 400 });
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

// ——— The engine setting (pi-native execution): what executes a type's runs ———

describe('the engine setting', () => {
	it('seeds pi for bugfix/feature/chore (the graph migration); default stays zeroshot', () => {
		const d = freshDb();
		expect(getWorkTypeSettings('chore', d).engine).toBe('pi');
		expect(getWorkTypeSettings('bugfix', d).engine).toBe('pi');
		expect(getWorkTypeSettings('feature', d).engine).toBe('pi');
		expect(getWorkTypeSettings('default', d).engine).toBe('zeroshot');
	});

	it('a saved row that predates the engine key reads the type default, other fields preserved', () => {
		const d = freshDb();
		d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(
			'work-type:bugfix',
			JSON.stringify({ deliveryLevel: 'push', autoRun: false, timeoutMinutes: 30, autoConfirm: false, updatedAt: '2026-12-01T00:00:00.000Z' })
		);
		const bugfix = getWorkTypeSettings('bugfix', d);
		expect(bugfix.engine).toBe('pi'); // the default fills the missing key — bugfix seeds pi now
		expect(bugfix.deliveryLevel).toBe('push'); // nothing else was lost
		expect(bugfix.timeoutMinutes).toBe(30);

		d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(
			'work-type:chore',
			JSON.stringify({ deliveryLevel: 'leave-local', autoRun: true, timeoutMinutes: 15, autoConfirm: true, updatedAt: '2026-12-01T00:00:00.000Z' })
		);
		expect(getWorkTypeSettings('chore', d).engine).toBe('pi'); // chore's seed default flips it
	});

	it('saves an explicit engine and rejects an unknown one', () => {
		const d = freshDb();
		expect(saveWorkTypeSettings('feature', { engine: 'pi' }, d)).toMatchObject({ ok: true });
		expect(getWorkTypeSettings('feature', d).engine).toBe('pi');
		// an explicit save also un-flips a default
		expect(saveWorkTypeSettings('chore', { engine: 'zeroshot' }, d)).toMatchObject({ ok: true });
		expect(getWorkTypeSettings('chore', d).engine).toBe('zeroshot');
		expect(saveWorkTypeSettings('chore', { engine: 'cli' }, d)).toMatchObject({ ok: false, status: 400 });
	});

	it('listWorkTypes carries the engine on every card', () => {
		const d = freshDb();
		const engines = Object.fromEntries(listWorkTypes(d, HOME).map((t) => [t.key, t.settings.engine]));
		expect(engines).toEqual({ default: 'zeroshot', bugfix: 'pi', feature: 'pi', chore: 'pi' });
	});
});
