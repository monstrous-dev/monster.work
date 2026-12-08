import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { db, closeDb } from '$lib/server/db';
import { getDirectAccess, setDirectAccess, DIRECT_ACCESS_LEVELS } from '$lib/server/access';
import {
	appendProjectEvent,
	insertDirectSession,
	listDirectSessions,
	listProjectEvents,
	renameDirectSession,
	deleteDirectSessionRow,
	getDirectSessionRow,
	type ProjectEventKind
} from '$lib/server/direct';
import {
	addSteering,
	clearSteering,
	clearSteeringById,
	peekSteering,
	peekSteeringById,
	steeringSection
} from '$lib/server/steering';
import { registerProject } from '$lib/server/projects';
import { createWorkItem } from '$lib/server/workitems';

// The workbench's server pieces: access levels, named sessions, the project ledger, steering.
// Each test opens its own throwaway database file — the singleton pattern from db.test.ts.

function freshDb(): ReturnType<typeof db> {
	closeDb();
	return db();
}

/** A real throwaway folder — registerProject refuses paths that are not directories. */
function newProject(name: string): number {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), `bench-${name.toLowerCase()}-`));
	const out = registerProject({ name, path: dir });
	if (!out.ok) throw new Error(out.error);
	return out.project.id;
}

describe('access — the one direct-mode knob', () => {
	it('defaults to full (locked decision 1) and round-trips', () => {
		freshDb();
		expect(getDirectAccess()).toBe('full');
		setDirectAccess('files');
		expect(getDirectAccess()).toBe('files');
		setDirectAccess('off');
		expect(getDirectAccess()).toBe('off');
	});

	it('knows its levels', () => {
		expect(DIRECT_ACCESS_LEVELS).toEqual(['full', 'files', 'off']);
	});
});

describe('direct sessions — named, per project (locked decision 3)', () => {
	it('creates, lists newest-first, renames, deletes', () => {
		freshDb();
		const projectId = newProject('Bench');
		const a = insertDirectSession(projectId, 'Session 1');
		const b = insertDirectSession(projectId, 'session 2');
		expect(listDirectSessions(projectId).map((s) => s.key)).toEqual([b.key, a.key]);
		expect(renameDirectSession(a.key, 'The auth refactor')?.title).toBe('The auth refactor');
		expect(getDirectSessionRow(a.key)?.title).toBe('The auth refactor');
		expect(deleteDirectSessionRow(b.key)).toBe(true);
		expect(listDirectSessions(projectId)).toHaveLength(1);
	});

	it('titles an untitled session by its project-side count', () => {
		freshDb();
		const projectId = newProject('Bench2');
		const one = insertDirectSession(projectId);
		expect(one.title).toBe('Session 1');
		const two = insertDirectSession(projectId);
		expect(two.title).toBe('Session 2');
	});
});

describe('project_events — direct turns and tool calls land in the ledger (locked decision 2)', () => {
	it('appends and lists in order, oldest first', () => {
		freshDb();
		const projectId = newProject('Ledger');
		appendProjectEvent(projectId, 'tool', 'edit — src/app.css');
		appendProjectEvent(projectId, 'turn', '[user] fix the margin\n[assistant] done — 4px added');
		const rows = listProjectEvents(projectId);
		expect(rows.map((r) => r.kind)).toEqual<ProjectEventKind[]>(['tool', 'turn']);
		expect(rows[0].text).toBe('edit — src/app.css');
	});
});

describe('steering — the note the NEXT run carries', () => {
	it('sets, peeks and clears by publicId', () => {
		freshDb();
		newProject('Steer');
		const item = createWorkItem({ title: 'Steered', spec: 'Add a margin.' });
		expect(peekSteering(item.publicId)).toBeNull();
		expect(addSteering(item.publicId, { note: 'use the design tokens' })).toEqual({
			ok: true,
			note: 'use the design tokens'
		});
		expect(peekSteering(item.publicId)).toBe('use the design tokens');
		clearSteering(item.publicId);
		expect(peekSteering(item.publicId)).toBeNull();
	});

	it('compiles the section into a run input, and clears by internal id', () => {
		expect(steeringSection(null)).toBe('');
		const section = steeringSection('pin the header');
		expect(section).toContain('## Steering notes');
		expect(section).toContain('pin the header');
		freshDb();
		const item = createWorkItem({ title: 'Steered 2', spec: 'Work.' });
		addSteering(item.publicId, { note: 'pin it' });
		expect(peekSteeringById(item.id)).toBe('pin it');
		clearSteeringById(item.id);
		expect(peekSteeringById(item.id)).toBeNull();
	});

	it('refuses an empty note and a missing item', () => {
		freshDb();
		expect(addSteering('no-such-item', { note: 'x' }).ok).toBe(false);
		newProject('Steer3');
		const item = createWorkItem({ title: 'Steered 3', spec: 'Work.' });
		expect(addSteering(item.publicId, { note: '   ' }).ok).toBe(false);
	});
});
