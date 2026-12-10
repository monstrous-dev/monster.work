import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
	TELEMETRY_SCHEMA,
	collectRunTelemetry,
	receiptUsage,
	usageFromAgentOutput,
	usageFromTelemetryArtifact,
	readLedgerUsage,
	withTelemetryUsage
} from '$lib/server/run-telemetry';
import { createWorkItem, finishRun, listAllRuns, startRun } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';
import type { ZeroshotReceipt } from '$lib/types';

// ——— Per-run usage: real token and cost numbers ———
// The collector's whole brain lives in run-telemetry.ts, so these tests drive it exactly as the
// settle path does: a fixture item dir holding the zeroshot artifacts, a fixture zeroshot dir
// holding the run ledger db (~/.zeroshot/<runId>.db, zeroshot v7's schema), and an in-memory
// app ledger for the runs-table round trip.

let TMP = '';
let zsDir = '';

beforeAll(() => {
	TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-telemetry-'));
	zsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-zeroshot-fixture-'));
});

afterAll(() => {
	fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
	fs.rmSync(zsDir, { recursive: true, force: true, maxRetries: 3 });
});

/** One AGENT_OUTPUT row's content_data: {type:'json', line:'<pi event JSON>'} — zeroshot's projection. */
const agentOutput = (event: Record<string, unknown>): string =>
	JSON.stringify({ type: 'json', line: JSON.stringify(event) });
const usageOf = (input: number, output: number, total: number) => ({
	input,
	output,
	cacheRead: 0,
	cacheWrite: 0,
	totalTokens: input + output,
	cost: { input: total * 0.9, output: total * 0.1, cacheRead: 0, cacheWrite: 0, total }
});

/** The ledger table exactly as zeroshot v7 creates it (ground truth: a live ~/.zeroshot/*.db). */
function createMessagesTable(d: DatabaseSync): void {
	d.exec(`
		CREATE TABLE messages (
			id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT,
			content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT
		);
	`);
}

function insertRows(
	d: DatabaseSync,
	rows: Array<{ topic: string; sender: string; data?: string; text?: string }>
): void {
	rows.forEach((r, i) => {
		d.prepare(
			'INSERT INTO messages (id, timestamp, topic, sender, receiver, content_text, content_data, metadata, cluster_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
		).run(`msg_${i}`, 1000 + i, r.topic, r.sender, 'broadcast', r.text ?? null, r.data ?? null, null, 'fixture-run');
	});
}

describe('usageFromAgentOutput — the fixture session (AC4)', () => {
	it('sums one usage per message window from a fixture session: non-zero totals (AC4, AC1)', () => {
		// One worker, three assistant messages. The first message's usage is repeated identically
		// across its deltas (observed ground truth), so naive summing would triple it.
		const rows = [
			{ topic: 'AGENT_LIFECYCLE', sender: 'worker', text: 'worker: STARTED' },
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_update', usage: {} }) },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(1000, 100, 0.01) })
			},
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(1000, 100, 0.01) })
			},
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_end' }) },
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(2000, 200, 0.02) })
			},
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_end' }) },
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(500, 50, 0.005) })
			},
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_end' }) }
		];
		const u = usageFromAgentOutput(rows.map((r) => ({ sender: r.sender, content_data: r.data ?? null })));
		expect(u).toEqual({
			inputTokens: 3500,
			outputTokens: 350,
			cacheReadInputTokens: 0,
			cacheCreationInputTokens: 0,
			totalCostUsd: 0.035,
			count: 3,
			source: 'ledger-events'
		});
	});

	it('keeps interleaved senders apart: no worker borrows a reviewer spend', () => {
		const rows = [
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
			{ topic: 'AGENT_OUTPUT', sender: 'reviewer', data: agentOutput({ type: 'message_start' }) },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(100, 10, 0.001) })
			},
			{
				topic: 'AGENT_OUTPUT',
				sender: 'reviewer',
				data: agentOutput({ type: 'message_update', usage: usageOf(300, 30, 0.003) })
			}
		];
		const u = usageFromAgentOutput(rows.map((r) => ({ sender: r.sender, content_data: r.data ?? null })));
		expect(u.inputTokens).toBe(400);
		expect(u.outputTokens).toBe(40);
		expect(u.totalCostUsd).toBe(0.004);
		expect(u.count).toBe(2);
	});

	it('counts usage seen before any message_start (compacted/tail streams) and skips torn lines', () => {
		const rows = [
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(10, 5, 0.0001) })
			},
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: 'not json at all' },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(10, 5, 0.0001) })
			},
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_update' }) }
		];
		const u = usageFromAgentOutput(rows.map((r) => ({ sender: r.sender, content_data: r.data ?? null })));
		expect(u.inputTokens).toBe(10); // same window twice — last value wins, once
		expect(u.count).toBe(1);
	});
});

describe('usageFromTelemetryArtifact — the artifact numbers win when zeroshot has any', () => {
	it('reads tokensByRole._total from a real zeroshot telemetry artifact', () => {
		const artifact = {
			schema: 'zeroshot-benchmark-telemetry/v1',
			runId: 'flaming-falcon-53',
			messageCount: 12,
			tokensByRole: {
				_total: {
					inputTokens: 1234,
					outputTokens: 567,
					cacheReadInputTokens: 8,
					cacheCreationInputTokens: 9,
					totalCostUsd: 0.0123,
					count: 4
				}
			}
		};
		expect(usageFromTelemetryArtifact(artifact)).toEqual({
			inputTokens: 1234,
			outputTokens: 567,
			cacheReadInputTokens: 8,
			cacheCreationInputTokens: 9,
			totalCostUsd: 0.0123,
			count: 4,
			source: 'zeroshot-artifact'
		});
	});

	it('reads the observed all-zero artifact (run 21: 4631 messages, count 0) as no usage', () => {
		const observed = {
			schema: 'zeroshot-benchmark-telemetry/v1',
			runId: 'silent-river-39',
			messageCount: 4631,
			tokensByRole: {
				_total: {
					inputTokens: 0,
					outputTokens: 0,
					cacheReadInputTokens: 0,
					cacheCreationInputTokens: 0,
					totalCostUsd: 0,
					count: 0
				}
			}
		};
		expect(usageFromTelemetryArtifact(observed)).toBeNull();
		expect(usageFromTelemetryArtifact(null)).toBeNull();
		expect(usageFromTelemetryArtifact({ schema: 'wrong' })).toBeNull();
		expect(usageFromTelemetryArtifact('junk')).toBeNull();
	});
});

describe('readLedgerUsage — the run ledger db', () => {
	it('aggregates the AGENT_OUTPUT stream and counts every message (AC4)', () => {
		const dbPath = path.join(zsDir, 'ledger-run.db');
		const d = new DatabaseSync(dbPath);
		createMessagesTable(d);
		insertRows(d, [
			{ topic: 'AGENT_LIFECYCLE', sender: 'worker', text: 'worker: STARTED' },
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(1000, 100, 0.01) })
			},
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_end' }) },
			{ topic: 'ISSUE_OPENED', sender: 'system', text: '# Fix the thing' },
			{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
			{
				topic: 'AGENT_OUTPUT',
				sender: 'worker',
				data: agentOutput({ type: 'message_update', usage: usageOf(500, 50, 0.005) })
			}
		]);
		d.close();
		const r = readLedgerUsage(zsDir, 'ledger-run');
		expect(r).not.toBeNull();
		expect(r!.messageCount).toBe(7);
		expect(r!.usage.inputTokens).toBe(1500);
		expect(r!.usage.outputTokens).toBe(150);
		expect(r!.usage.totalCostUsd).toBe(0.015);
	});

	it('null when the ledger is gone, unreadable, or the runId could name another file', () => {
		expect(readLedgerUsage(zsDir, 'no-such-run')).toBeNull();
		expect(readLedgerUsage(zsDir, '../escape')).toBeNull();
		expect(readLedgerUsage(zsDir, 'sub/dir')).toBeNull();
		fs.writeFileSync(path.join(zsDir, 'junk-run.db'), 'not a database', 'utf8');
		expect(readLedgerUsage(zsDir, 'junk-run')).toBeNull();
	});
});

describe('collectRunTelemetry — artifact first, the event stream as the fallback (AC3)', () => {
	it('captures the run from its ledger when the zeroshot artifact is all zero, and writes the corrected telemetry file (AC1)', () => {
		const itemDir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-item-'));
		try {
			// The artifact exactly as zeroshot wrote it for run 21 — every counter zero.
			fs.writeFileSync(
				path.join(itemDir, 'run-21.zsresult.json.telemetry.json'),
				JSON.stringify({
					schema: 'zeroshot-benchmark-telemetry/v1',
					runId: 'silent-river-39',
					messageCount: 4631,
					tokensByRole: {
						_total: {
							inputTokens: 0,
							outputTokens: 0,
							cacheReadInputTokens: 0,
							cacheCreationInputTokens: 0,
							totalCostUsd: 0,
							count: 0
						}
					}
				}),
				'utf8'
			);
			const d = new DatabaseSync(path.join(zsDir, 'silent-river-39.db'));
			createMessagesTable(d);
			insertRows(d, [
				{ topic: 'AGENT_OUTPUT', sender: 'worker', data: agentOutput({ type: 'message_start' }) },
				{
					topic: 'AGENT_OUTPUT',
					sender: 'worker',
					data: agentOutput({ type: 'message_update', usage: usageOf(19523, 97, 0.003) })
				}
			]);
			d.close();

			const capture = collectRunTelemetry({
				runRowId: 21,
				zeroshotRunId: 'silent-river-39',
				itemDir,
				zeroshotDir: zsDir
			});
			expect(capture).not.toBeNull();
			expect(capture!.usage).toMatchObject({
				inputTokens: 19523,
				outputTokens: 97,
				totalCostUsd: 0.003,
				count: 1,
				source: 'ledger-events'
			});
			expect(capture!.artifact).toBe('run-21.telemetry.json');

			// The corrected file: non-zero tokens that plausibly match the message count (AC1).
			const corrected = JSON.parse(fs.readFileSync(path.join(itemDir, 'run-21.telemetry.json'), 'utf8')) as {
				schema: string;
				runId: string;
				run: number;
				messageCount: number;
				tokens: { inputTokens: number; outputTokens: number; totalCostUsd: number };
			};
			expect(corrected.schema).toBe(TELEMETRY_SCHEMA);
			expect(corrected.runId).toBe('silent-river-39');
			expect(corrected.run).toBe(21);
			expect(corrected.messageCount).toBe(2);
			expect(corrected.tokens.inputTokens).toBe(19523);
			// zeroshot's own artifact is never overwritten — the audit trail stays intact.
			const untouched = JSON.parse(
				fs.readFileSync(path.join(itemDir, 'run-21.zsresult.json.telemetry.json'), 'utf8')
			) as { tokensByRole: { _total: { inputTokens: number } } };
			expect(untouched.tokensByRole._total.inputTokens).toBe(0);
		} finally {
			fs.rmSync(itemDir, { recursive: true, force: true, maxRetries: 3 });
		}
	});

	it('uses the artifact untouched when zeroshot recorded real totals', () => {
		const itemDir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-item-'));
		try {
			fs.writeFileSync(
				path.join(itemDir, 'run-2.zsresult.json.telemetry.json'),
				JSON.stringify({
					schema: 'zeroshot-benchmark-telemetry/v1',
					runId: 'flaming-falcon-53',
					messageCount: 9,
					tokensByRole: {
						_total: {
							inputTokens: 100,
							outputTokens: 20,
							cacheReadInputTokens: 0,
							cacheCreationInputTokens: 0,
							totalCostUsd: 0.002,
							count: 2
						}
					}
				}),
				'utf8'
			);
			const capture = collectRunTelemetry({
				runRowId: 2,
				zeroshotRunId: 'flaming-falcon-53',
				itemDir,
				zeroshotDir: zsDir
			});
			expect(capture!.usage.source).toBe('zeroshot-artifact');
			expect(capture!.usage.inputTokens).toBe(100);
			expect(capture!.artifact).toBeNull();
			expect(fs.existsSync(path.join(itemDir, 'run-2.telemetry.json'))).toBe(false);
		} finally {
			fs.rmSync(itemDir, { recursive: true, force: true, maxRetries: 3 });
		}
	});

	it('null when nothing was captured — a missing artifact and a missing ledger never invent zeros', () => {
		const itemDir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-item-'));
		try {
			expect(collectRunTelemetry({ runRowId: 3, zeroshotRunId: 'ghost-run', itemDir, zeroshotDir: zsDir })).toBeNull();
			expect(collectRunTelemetry({ runRowId: 3, zeroshotRunId: null, itemDir, zeroshotDir: zsDir })).toBeNull();
			expect(fs.existsSync(path.join(itemDir, 'run-3.telemetry.json'))).toBe(false);
		} finally {
			fs.rmSync(itemDir, { recursive: true, force: true, maxRetries: 3 });
		}
	});
});

describe('the receipt stamp — usage written into the receipt (AC3) and read back for the ledger (AC2)', () => {
	it('stamps telemetryUsage into the receipt and folds verdict fields on top, not under', () => {
		const receipt: ZeroshotReceipt = { runId: 'silent-river-39', outcome: 'task_failure' };
		const capture = {
			usage: {
				inputTokens: 19523,
				outputTokens: 97,
				cacheReadInputTokens: 0,
				cacheCreationInputTokens: 0,
				totalCostUsd: 0.003,
				count: 1,
				source: 'ledger-events' as const
			},
			artifact: 'run-21.telemetry.json'
		};
		const stamped = withTelemetryUsage(receipt, capture);
		expect(stamped!.telemetryUsage).toEqual({
			inputTokens: 19523,
			outputTokens: 97,
			cacheReadInputTokens: 0,
			cacheCreationInputTokens: 0,
			totalCostUsd: 0.003,
			count: 1,
			source: 'ledger-events',
			artifact: 'run-21.telemetry.json'
		});
		// The verdict fold (withError) spreads after the stamp — the error survives.
		const folded = { ...stamped, error: 'zeroshot reported a failure' };
		expect(folded.error).toBe('zeroshot reported a failure');
		expect(folded.telemetryUsage).toBeDefined();
	});

	it('leaves the receipt untouched when there is nothing to stamp', () => {
		const receipt: ZeroshotReceipt = { runId: 'x' };
		expect(withTelemetryUsage(receipt, null)).toBe(receipt);
		expect(withTelemetryUsage(null, null)).toBeNull();
	});

	it('reads a stamped receipt back and reads an unstamped one as null', () => {
		const receipt: ZeroshotReceipt = {
			runId: 'x',
			telemetryUsage: {
				inputTokens: 100,
				outputTokens: 20,
				cacheReadInputTokens: 0,
				cacheCreationInputTokens: 0,
				totalCostUsd: 0.002,
				count: 2,
				source: 'zeroshot-artifact'
			}
		};
		expect(receiptUsage(receipt)).toMatchObject({ inputTokens: 100, outputTokens: 20, totalCostUsd: 0.002, count: 2 });
		expect(receiptUsage({ runId: 'old' })).toBeNull();
		expect(receiptUsage(null)).toBeNull();
	});

	it('the runs ledger surfaces tokens and cost per run (AC2)', () => {
		const d = freshDb();
		const item = createWorkItem({ title: 'Count my tokens', spec: 'spend, visibly' }, d);
		const run = startRun(item.id, d);
		const receipt: ZeroshotReceipt = {
			runId: 'flaming-falcon-53',
			outcome: 'completed',
			telemetryUsage: {
				inputTokens: 1234,
				outputTokens: 567,
				cacheReadInputTokens: 0,
				cacheCreationInputTokens: 0,
				totalCostUsd: 0.0123,
				count: 4,
				source: 'zeroshot-artifact'
			}
		};
		const finished = finishRun(run.id, { status: 'done', runId: 'flaming-falcon-53', receipt }, d);
		expect(finished!.usage).toMatchObject({ inputTokens: 1234, outputTokens: 567, totalCostUsd: 0.0123 });
		const ledgerRow = listAllRuns(10, d).find((r) => r.id === run.id)!;
		expect(ledgerRow.usage).toMatchObject({ inputTokens: 1234, totalCostUsd: 0.0123 });
		// A run that predates the stamp reads as no usage — never invented zeros.
		const bare = startRun(item.id, d);
		finishRun(bare.id, { status: 'failed', runId: null, receipt: { error: 'boom' } }, d);
		expect(listAllRuns(10, d).find((r) => r.id === bare.id)!.usage).toBeNull();
	});
});
