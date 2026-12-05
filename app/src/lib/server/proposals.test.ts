import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
	autoConfirmable,
	forgetProposal,
	getProposal,
	isProposing,
	needsPick,
	proposalStatus,
	rememberProposal
} from './proposals';
import { confirmClassification, createWorkItem, getWorkItemByPublicId, getWorkItemDetail } from './workitems';
import { registerProject } from './projects';
import { freshDb } from './testing';

// ——— The proposal store and the one rule the processor and the inbox share ———

afterEach(() => forgetProposal(1));

describe('autoConfirmable', () => {
	it('a known profile and either no target or an existing folder', () => {
		expect(autoConfirmable({ profile: 'feature', targetProject: null, rationale: null, error: null })).toBe(true);
		expect(autoConfirmable({ profile: 'bugfix', targetProject: os.tmpdir(), rationale: null, error: null })).toBe(true);
		expect(
			autoConfirmable({
				profile: 'default',
				targetProject: path.join(os.tmpdir(), 'no-such-folder-xyz'),
				rationale: null,
				error: null
			})
		).toBe(false);
		expect(autoConfirmable({ profile: null, targetProject: null, rationale: null, error: 'x' })).toBe(false);
		expect(autoConfirmable(null)).toBe(false);
	});
});

describe('the in-memory store', () => {
	it('remembers, reports, forgets', () => {
		expect(getProposal(1)).toBeNull();
		expect(needsPick(1)).toBe(false);
		rememberProposal(1, { profile: null, targetProject: null, rationale: null, error: 'pick' });
		expect(getProposal(1)?.error).toBe('pick');
		expect(needsPick(1)).toBe(true);
		expect(proposalStatus(1)).toEqual({
			proposal: { profile: null, targetProject: null, rationale: null, error: 'pick' },
			proposing: false
		});
		expect(isProposing(1)).toBe(false);
		forgetProposal(1);
		expect(getProposal(1)).toBeNull();
	});

	it('a sound proposal is not a pick', () => {
		rememberProposal(1, { profile: 'chore', targetProject: null, rationale: 'r', error: null });
		expect(needsPick(1)).toBe(false);
	});
});

describe('confirmClassification — the yes', () => {
	const SPEC = 'A spec that is long enough for the intake contract.';

	it('pins profile and target, queues the item, forgets the proposal', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Confirm me', spec: SPEC }, d);
		rememberProposal(item.id, { profile: 'feature', targetProject: null, rationale: 'r', error: null });
		// the registry gates targets: the folder must be registered before a pick can pin it
		const reg = registerProject({ name: 'tmp', path: os.tmpdir() }, d);
		if (!reg.ok) throw new Error(reg.error);
		const queued = confirmClassification(item.publicId, 'feature', os.tmpdir(), d);
		expect(queued).toMatchObject({
			status: 'queued',
			profile: 'feature',
			targetProject: os.tmpdir(),
			lastRunNote: null
		});
		expect(getProposal(item.id)).toBeNull();
	});

	it('refuses a target that is not a folder, and an item that is already past classification', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Confirm me', spec: SPEC }, d);
		// an unregistered folder is refused before it is ever a directory question
		expect(() =>
			confirmClassification(item.publicId, 'bugfix', path.join(os.tmpdir(), 'no-such-folder-xyz'), d)
		).toThrow(/not registered/);
		expect(getWorkItemByPublicId(item.publicId, d)?.status).toBe('captured');
		confirmClassification(item.publicId, 'bugfix', undefined, d);
		expect(() => confirmClassification(item.publicId, 'bugfix', undefined, d)).toThrow(/already queued/);
	});

	it('the item the page reads carries the proposal while it classifies, and none once queued', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Detail', spec: SPEC }, d);
		rememberProposal(item.id, { profile: null, targetProject: null, rationale: null, error: 'off-format' });
		expect(getWorkItemDetail(item.publicId, d)).toMatchObject({
			status: 'captured',
			proposal: { profile: null },
			proposing: false
		});
		confirmClassification(item.publicId, 'chore', undefined, d);
		expect(getWorkItemDetail(item.publicId, d)).toMatchObject({ status: 'queued', proposal: null, urgent: [] });
	});
});
