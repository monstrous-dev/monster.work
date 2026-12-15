import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import type { ToolInfo } from '$lib/types';

// ——— The Tools tab's registry (2026-12-15) ———
// Each tool is a real capability with an on/off switch stored in the settings table. The first
// is the SFE composition CLI: when on, new work filed at /inbox/new is auto-assigned a Surface ·
// Core Feature · Entity from the project's `.monster/sfe.json`, and the map is kept fresh; when
// off, grilling asks the person which SFE the work touches instead. Default: off.

export const TOOL_KEYS = ['sfe'] as const;
export type ToolKey = (typeof TOOL_KEYS)[number];

const settingKey = (key: ToolKey) => `tool.${key}.enabled`;

export function isToolKey(key: unknown): key is ToolKey {
	return typeof key === 'string' && (TOOL_KEYS as readonly string[]).includes(key);
}

/** True only when the tool was explicitly switched on. Unknown keys are false. */
export function isToolEnabled(key: ToolKey | string, database: DatabaseSync = db()): boolean {
	if (!isToolKey(key)) return false;
	const row = database.prepare('SELECT value FROM settings WHERE key = ?').get(settingKey(key)) as
		{ value: string } | undefined;
	return row?.value === '1';
}

/** The SFE tool's convenience check — the one tool the intake and grilling paths consult. */
export function isSfeToolEnabled(database: DatabaseSync = db()): boolean {
	return isToolEnabled('sfe', database);
}

export function setToolEnabled(key: ToolKey, enabled: boolean, database: DatabaseSync = db()): void {
	database
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
			 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(settingKey(key), enabled ? '1' : '0');
}

const SFE_TOOL: Omit<ToolInfo, 'enabled'> = {
	key: 'sfe',
	name: 'SFE composition CLI',
	kind: 'cli',
	command: 'npm run sfe -- <project folder>',
	description:
		'Scans a project on demand and maps its composition of Surfaces, Core Features and Entities in a few seconds. Writes the map to .monster/sfe.json inside the project folder, where it stays in context for the Chief, grilling, classification and item chats.',
	whenOn:
		"Every work item filed at New is automatically assigned a Surface · Core Feature · Entity from the project map (also when the classifier settles a target project), and each project's .monster/sfe.json refreshes in the background — a sidebar notification tells you when a map is updated.",
	whenOff:
		'Nothing is auto-assigned: the grilling session asks you which Surface, Core Feature and Entity the work touches, and the New form lets you type them.'
};

/** Every tool with its live on/off state — what the Tools tab renders. */
export function listTools(database: DatabaseSync = db()): ToolInfo[] {
	return [{ ...SFE_TOOL, enabled: isSfeToolEnabled(database) }];
}
