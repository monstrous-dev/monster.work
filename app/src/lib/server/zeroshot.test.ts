import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
	RUN_TIMEOUT_MS,
	buildZeroshotArgs,
	composeSpec,
	liveRunCount,
	profileConfigArg,
	resolveCwd,
	resolveZeroshotEntry,
	runZeroshot,
	startZeroshotRun,
	stopAllRuns,
	type RunOptions,
	type ZeroshotRunner,
	writeBundledProfile
} from '$lib/server/zeroshot';
import { createWorkItem, getWorkItemByPublicId } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';
import { SETTLEMENT_VERDICT, SETTLEMENT_WARNING } from '$lib/server/receipt';
import type { WorkItem } from '$lib/types';

// The spawn seam is the bug: the resume surface's prompt must reach the child as ONE argv element.
// The mock delegates to the real child_process by default (the shim-fixture test spawns a real
// node child); the argv test swaps in a stub for exactly one call to inspect the invocation.
vi.mock('node:child_process', async (importOriginal) => {
	const actual = await importOriginal<typeof import('node:child_process')>();
	return { ...actual, spawnSync: vi.fn(actual.spawnSync) };
});

// ——— the execution core, with the CLI behind an injectable runner ———

let TMP = '';
beforeEach(() => {
	TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-zeroshot-'));
});
afterEach(() => {
	fs.rmSync(TMP, { recursive: true, force: true });
	vi.restoreAllMocks();
});

const V7_RECEIPT = JSON.parse(
	fs.readFileSync(new URL('./__fixtures__/receipt-v7.json', import.meta.url), 'utf8')
) as Record<string, unknown>;

const item = (over: Partial<Parameters<typeof createWorkItem>[0]> = {}, d = freshDb()): WorkItem =>
	createWorkItem(
		{
			title: 'Fix the login button',
			spec: 'The login button never submits on Safari 17.',
			targetProject: TMP,
			...over
		},
		d
	);

/** Like the real runner: reports the child pid, writes the atomic receipt where the adapter asked. */
const okRunner = (receipt: unknown = V7_RECEIPT) =>
	vi.fn(async (args: string[], opts: RunOptions) => {
		opts.onSpawn?.(4321, () => {});
		const resultFile = args[args.indexOf('--result-file') + 1] as string;
		fs.writeFileSync(resultFile, JSON.stringify(receipt), 'utf8');
		return { code: 0, stdout: 'cluster complete\n', stderr: '' };
	});

const failRunner = (code: number, stderr: string, timedOut = false) =>
	vi.fn(async (_args: string[], opts: RunOptions) => {
		opts.onSpawn?.(4321, () => {});
		return { code, stdout: '', stderr, timedOut };
	});

describe('buildZeroshotArgs / composeSpec', () => {
	it('the argv is file-based, isolation off, pi provider, quiet, with the receipt path — no delivery flags', () => {
		const args = buildZeroshotArgs('in.md', 'out.json');
		expect(args).toEqual([
			'run',
			'in.md',
			'--no-isolation',
			'--provider',
			'pi',
			'--quiet',
			'--result-file',
			'out.json'
		]);
		expect(args).not.toContain('--pr');
		expect(args).not.toContain('--ship');
		expect(RUN_TIMEOUT_MS).toBeGreaterThanOrEqual(20 * 60_000);
	});

	it('spec.md carries the title, the spec, the target and how to finish', () => {
		const md = composeSpec({
			publicId: 'pub-1',
			title: 'Fix login',
			spec: 'Button does nothing on Safari.',
			targetProject: 'E:/repo'
		});
		expect(md).toContain('# Fix login');
		expect(md).toContain('Button does nothing on Safari.');
		expect(md).toContain('E:/repo');
		expect(md).toContain('closing JSON result block');
		expect(composeSpec({ publicId: 'pub-1', title: 't', spec: 's', targetProject: null })).toContain('(none');
	});

	it('states the settlement contract at the TOP of the task — before the spec body — and re-states it in the instructions (AC2)', () => {
		const md = composeSpec({
			publicId: 'pub-1',
			title: 'Fix login',
			spec: 'Button does nothing on Safari.',
			targetProject: null
		});
		const top = md.indexOf('## Settlement contract (read first)');
		expect(top).toBeGreaterThan(0); // after the title, before everything else
		expect(top).toBeLessThan(md.indexOf('Button does nothing'));
		// the instructions re-state it instead of teaching prose finishing — the old wording
		// ("Finish with a short summary") is what taught workers to end without the closing block
		expect(md).not.toContain('Finish with a short summary');
		const instructions = md.indexOf('## Instructions');
		expect(instructions).toBeGreaterThan(md.indexOf('Button does nothing'));
		expect(md.slice(instructions)).toContain('closing JSON result block');
	});

	it('the pinned work-type graph rides as the process contract; no graph, no contract', () => {
		const md = composeSpec(
			{ publicId: 'pub-1', title: 'Fix login', spec: 'Button does nothing.', targetProject: null },
			['## Process contract', '', '### Fix the bug — worker (do this work)', '', 'Reproduce it.'].join('\n')
		);
		expect(md).toContain('## Process contract');
		expect(md.indexOf('Process contract')).toBeGreaterThan(md.indexOf('Button does nothing.'));
		expect(md).toContain('Reproduce it.');
		// without a graph (pre-seed rows) the spec carries no contract section
		const plain = composeSpec({ publicId: 'pub-1', title: 't', spec: 's', targetProject: null });
		expect(plain).not.toContain('Process contract');
	});
});

describe('resolveCwd', () => {
	it('is the target when it is a directory, the home when there is no target, an error otherwise', () => {
		expect(resolveCwd(TMP, 'E:/home')).toEqual({ cwd: TMP });
		expect(resolveCwd(null, 'E:/home')).toEqual({ cwd: 'E:/home' });
		expect(resolveCwd(path.join(TMP, 'nope'), 'E:/home')).toMatchObject({
			error: expect.stringContaining('not a directory')
		});
		const file = path.join(TMP, 'file.txt');
		fs.writeFileSync(file, 'x');
		expect(resolveCwd(file, 'E:/home')).toMatchObject({ error: expect.stringContaining('not a directory') });
	});
});

describe('startZeroshotRun', () => {
	it("writes spec.md under items/<publicId>, runs the CLI in the target project, and lands the run as done with zeroshot's run id", async () => {
		const d = freshDb();
		const it_ = item({}, d);
		const runner = okRunner();
		const { run, done } = startZeroshotRun(it_, { runner, database: d, itemsDir: TMP });

		// The ledger row exists before the child does.
		expect(run.status).toBe('running');
		expect(getWorkItemByPublicId(it_.publicId, d)?.status).toBe('running');

		const finished = await done;
		const [args, opts] = runner.mock.calls[0];
		const specFile = path.join(TMP, it_.publicId, 'spec.md');
		expect(args).toEqual([
			'run',
			specFile,
			'--no-isolation',
			'--provider',
			'pi',
			'--quiet',
			'--result-file',
			path.join(TMP, it_.publicId, `run-${run.id}.zsresult.json`)
		]);
		expect(fs.existsSync(specFile)).toBe(true); // the spec stays: it is the item's, not engine text
		expect(fs.existsSync(args[7] as string)).toBe(true); // the receipt stays for the ledger
		expect(opts.cwd).toBe(TMP);
		expect(opts.timeoutMs).toBe(RUN_TIMEOUT_MS);

		expect(finished).toMatchObject({
			id: run.id,
			status: 'done',
			runId: 'flaming-falcon-53',
			summary: 'cluster complete',
			error: null
		});
		expect(getWorkItemByPublicId(it_.publicId, d)).toMatchObject({
			status: 'done',
			runId: 'flaming-falcon-53',
			latestRun: { status: 'done' }
		});
		expect(liveRunCount()).toBe(0);
	});

	it('falls back to the home directory when the item names no target project', async () => {
		const d = freshDb();
		const runner = okRunner();
		const { done } = startZeroshotRun(item({ targetProject: undefined }, d), {
			runner,
			database: d,
			itemsDir: TMP,
			home: TMP
		});
		await done;
		expect(runner.mock.calls[0][1].cwd).toBe(TMP);
	});

	it('fails the run when the CLI exits non-zero, keeping the stderr tail as the reason and the item as failed', async () => {
		const d = freshDb();
		const it_ = item({}, d);
		const runner = failRunner(1, 'Error: provider "pi" is not configured\n');
		const { done } = startZeroshotRun(it_, { runner, database: d, itemsDir: TMP });
		expect(await done).toMatchObject({
			status: 'failed',
			runId: null,
			error: 'Error: provider "pi" is not configured'
		});
		expect(getWorkItemByPublicId(it_.publicId, d)).toMatchObject({ status: 'failed', runId: null });
	});

	it('labels a timeout', async () => {
		const d = freshDb();
		const { done } = startZeroshotRun(item({}, d), { runner: failRunner(-1, '', true), database: d, itemsDir: TMP });
		expect(await done).toMatchObject({ status: 'failed', error: 'timed out after 20 min' });
	});

	it('resolves a spawn failure (ENOENT) as a failed step, never a throw', async () => {
		const d = freshDb();
		const { done } = startZeroshotRun(item({}, d), {
			runner: failRunner(-1, 'spawn zeroshot.cmd ENOENT'),
			database: d,
			itemsDir: TMP
		});
		expect(await done).toMatchObject({ status: 'failed', error: 'spawn zeroshot.cmd ENOENT' });
	});

	it('refuses a target project that is not a directory without spawning', async () => {
		const d = freshDb();
		const runner = okRunner();
		const { done } = startZeroshotRun(item({ targetProject: path.join(TMP, 'gone') }, d), {
			runner,
			database: d,
			itemsDir: TMP
		});
		expect(await done).toMatchObject({ status: 'failed', error: expect.stringContaining('not a directory') });
		expect(runner).not.toHaveBeenCalled();
	});

	// AC4 fixture: the observed silent-river-39 shape — a run whose worker output lacks the closing
	// JSON block (zeroshot marks it structured_output_invalid) but whose own verification passed
	// (tests green, recorded in the trace). It must settle as success-with-warning, not failed.
	const SETTLEMENT_RECEIPT = {
		schema: 'zeroshot-benchmark-result/v1',
		runId: 'silent-river-39',
		outcome: 'task_failure',
		terminalOwner: 'task',
		code: 'structured_output_invalid',
		kind: 'declared_failure',
		retryable: false
	};
	const GREEN = ' Test Files  4 passed (4)\n      Tests  29 passed (29)\n';

	const settlementRunner = (stdout = GREEN, stderr = '') =>
		vi.fn(async (args: string[], opts: RunOptions) => {
			opts.onSpawn?.(4321, () => {});
			const resultFile = args[args.indexOf('--result-file') + 1] as string;
			fs.writeFileSync(resultFile, JSON.stringify(SETTLEMENT_RECEIPT), 'utf8');
			return { code: 1, stdout, stderr };
		});

	it('settles a settlement miss over a green trace as done-with-warning — the receipt says so honestly', async () => {
		const d = freshDb();
		const it_ = item({}, d);
		const { done } = startZeroshotRun(it_, { runner: settlementRunner(), database: d, itemsDir: TMP });
		const finished = await done;
		expect(finished).toMatchObject({ status: 'done', runId: 'silent-river-39', error: null });
		expect(finished?.summary).toBe(SETTLEMENT_VERDICT);
		expect(finished?.receipt?.warning).toBe(SETTLEMENT_WARNING);
		expect(getWorkItemByPublicId(it_.publicId, d)).toMatchObject({ status: 'done', runId: 'silent-river-39' });
	});

	it('keeps a non-settlement failure failed even when the trace is green — only the contract miss upgrades', async () => {
		const d = freshDb();
		const it_ = item({}, d);
		// Green tests in the trace, but the exit is a provider failure with no settlement markers:
		// no upgrade, the run stays failed.
		const runner = vi.fn(async (_args: string[], opts: RunOptions) => {
			opts.onSpawn?.(4321, () => {});
			return { code: 1, stdout: GREEN, stderr: 'Error: provider "pi" is not configured\n' };
		});
		const { done } = startZeroshotRun(it_, { runner, database: d, itemsDir: TMP });
		expect(await done).toMatchObject({ status: 'failed', error: 'Error: provider "pi" is not configured' });
		expect(getWorkItemByPublicId(it_.publicId, d)).toMatchObject({ status: 'failed' });
	});

	it('stamps real tokens and cost into the receipt when zeroshot records none — the failed-run spend is visible (telemetry AC1/AC3)', async () => {
		const d = freshDb();
		const it_ = item({}, d);
		const zsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-zs-usage-'));
		try {
			// zeroshot's side: an all-zero telemetry artifact beside the receipt (the observed run-21
			// shape) and a run ledger whose AGENT_OUTPUT stream carries the real per-call usage.
			const agentOutput = (event: Record<string, unknown>) =>
				JSON.stringify({ type: 'json', line: JSON.stringify(event) });
			const usage = { input: 19523, output: 97, cacheRead: 0, cacheWrite: 0, cost: { total: 0.003 } };
			const receiptWithZeros = {
				...V7_RECEIPT,
				telemetry: { artifact: 'run-1.zsresult.json.telemetry.json', byteLength: 233, sha256: 'x' }
			};
			const runner = vi.fn(async (args: string[], opts: RunOptions) => {
				opts.onSpawn?.(4321, () => {});
				const resultFile = args[args.indexOf('--result-file') + 1] as string;
				fs.writeFileSync(resultFile, JSON.stringify(receiptWithZeros), 'utf8');
				fs.writeFileSync(
					`${resultFile}.telemetry.json`,
					JSON.stringify({
						schema: 'zeroshot-benchmark-telemetry/v1',
						runId: 'flaming-falcon-53',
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
				const ledger = new DatabaseSync(path.join(zsDir, 'flaming-falcon-53.db'));
				ledger.exec(
					'CREATE TABLE messages (id TEXT, timestamp INTEGER, topic TEXT, sender TEXT, receiver TEXT, content_text TEXT, content_data TEXT, metadata TEXT, cluster_id TEXT)'
				);
				ledger
					.prepare('INSERT INTO messages (id, timestamp, topic, sender, content_data) VALUES (?, ?, ?, ?, ?)')
					.run('m1', 1, 'AGENT_OUTPUT', 'worker', agentOutput({ type: 'message_start' }));
				ledger
					.prepare('INSERT INTO messages (id, timestamp, topic, sender, content_data) VALUES (?, ?, ?, ?, ?)')
					.run('m2', 2, 'AGENT_OUTPUT', 'worker', agentOutput({ type: 'message_update', usage }));
				ledger.close();
				return { code: 0, stdout: 'cluster complete\n', stderr: '' };
			});
			const { done } = startZeroshotRun(it_, { runner, database: d, itemsDir: TMP, zeroshotDir: zsDir });
			const finished = await done;
			expect(finished?.usage).toMatchObject({
				inputTokens: 19523,
				outputTokens: 97,
				totalCostUsd: 0.003,
				source: 'ledger-events'
			});
			expect(finished?.receipt?.telemetryUsage).toMatchObject({ inputTokens: 19523, artifact: 'run-1.telemetry.json' });
			// The corrected telemetry file lands beside the receipt (AC1: telemetry.json reports non-zero).
			const corrected = JSON.parse(fs.readFileSync(path.join(TMP, it_.publicId, 'run-1.telemetry.json'), 'utf8')) as {
				tokens: { inputTokens: number; outputTokens: number };
				messageCount: number;
			};
			expect(corrected.tokens.inputTokens).toBe(19523);
			expect(corrected.tokens.outputTokens).toBe(97);
		} finally {
			fs.rmSync(zsDir, { recursive: true, force: true, maxRetries: 3 });
		}
	});

	it('a run with nothing to capture settles exactly as before — no stamp, no invented zeros', async () => {
		const d = freshDb();
		const it_ = item({}, d);
		const zsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-zs-usage-'));
		try {
			const { done } = startZeroshotRun(it_, { runner: okRunner(), database: d, itemsDir: TMP, zeroshotDir: zsDir });
			const finished = await done;
			expect(finished).toMatchObject({ status: 'done', runId: 'flaming-falcon-53' });
			expect(finished?.usage).toBeNull();
			expect(finished?.receipt?.telemetryUsage).toBeUndefined();
		} finally {
			fs.rmSync(zsDir, { recursive: true, force: true, maxRetries: 3 });
		}
	});
});

describe('stopAllRuns', () => {
	it("kills only the recorded child (through the runner's own handle) and fails the ledger with the reason", async () => {
		const d = freshDb();
		let killed = false;
		const runner: ZeroshotRunner = async (_args, opts) => {
			opts.onSpawn?.(9999, () => {
				killed = true;
			});
			await new Promise((r) => setTimeout(r, 40));
			return { code: -1, stdout: '', stderr: '' };
		};
		const { done } = startZeroshotRun(item({}, d), { runner, database: d, itemsDir: TMP });
		await new Promise((r) => setTimeout(r, 10));
		expect(liveRunCount()).toBe(1);
		expect(stopAllRuns('server shutdown')).toBe(1);
		expect(killed).toBe(true);
		expect(await done).toMatchObject({ status: 'failed', error: 'server shutdown' });
		expect(liveRunCount()).toBe(0);
	});
});

describe('profiles (ADR-0021) — buildZeroshotArgs / profileConfigArg', () => {
	const BASE = ['run', 'in.md', '--no-isolation', '--provider', 'pi', '--quiet', '--result-file', 'out.json'];

	it('no profile is phase 1’s argv, flag for flag — nothing changes for items filed before', () => {
		expect(buildZeroshotArgs('in.md', 'out.json')).toEqual(BASE);
		expect(buildZeroshotArgs('in.md', 'out.json', null, TMP)).toEqual(BASE);
		expect(buildZeroshotArgs('in.md', 'out.json', undefined, TMP)).toEqual(BASE);
	});

	it('`default` with nothing authored is zeroshot’s own default config: still no flag', () => {
		expect(buildZeroshotArgs('in.md', 'out.json', 'default', TMP)).toEqual(BASE);
	});

	it('a named profile with nothing authored or bundled rides bare — zeroshot 7.0.1 has no --profile flag', () => {
		expect(buildZeroshotArgs('in.md', 'out.json', 'bugfix', TMP)).toEqual([...BASE, '--config', 'bugfix']);
		expect(profileConfigArg('bugfix', TMP)).toBe('bugfix');
		// A plain name with no bundled shape passes through bare, for a config zeroshot ships later.
		expect(profileConfigArg('refactor', TMP)).toBe('refactor');
	});

	it('the bundled archetype config rides by path: the person’s file wins, else the one written for this run, else bare', () => {
		expect(buildZeroshotArgs('in.md', 'out.json', 'chore', TMP, '/run/profile-chore.json')).toEqual([
			...BASE,
			'--config',
			'/run/profile-chore.json'
		]);
		fs.mkdirSync(path.join(TMP, 'profiles'));
		fs.writeFileSync(path.join(TMP, 'profiles', 'chore.json'), '{}');
		expect(buildZeroshotArgs('in.md', 'out.json', 'chore', TMP, '/run/profile-chore.json')).toEqual([
			...BASE,
			'--config',
			path.join(TMP, 'profiles', 'chore.json')
		]);
		fs.rmSync(path.join(TMP, 'profiles'), { recursive: true, force: true });
	});

	it('writeBundledProfile materializes the archetype with every param defaulted; nothing for other names', () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-profile-'));
		try {
			for (const name of ['bugfix', 'feature', 'chore'] as const) {
				const file = writeBundledProfile(name, dir);
				expect(file).toBe(path.join(dir, `profile-${name}.json`));
				const config = JSON.parse(fs.readFileSync(file!, 'utf8')) as {
					params: Record<string, { default?: unknown }>;
					agents: unknown[];
				};
				expect(config.agents.length).toBeGreaterThan(0);
				// zeroshot refuses a standalone --config whose params lack defaults (task_type came from its conductor).
				for (const [key, param] of Object.entries(config.params)) expect(param.default, `${name}.${key}`).toBeDefined();
			}
			expect(writeBundledProfile('default', dir)).toBeNull();
			expect(writeBundledProfile('refactor', dir)).toBeNull();
			expect(writeBundledProfile(null, dir)).toBeNull();
			expect(fs.readdirSync(dir).sort()).toEqual(['profile-bugfix.json', 'profile-chore.json', 'profile-feature.json']);
		} finally {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	it('an authored file under $MONSTER_WORK_HOME/profiles/<name>.json wins: zeroshot takes the path as-is', () => {
		fs.mkdirSync(path.join(TMP, 'profiles'));
		fs.writeFileSync(path.join(TMP, 'profiles', 'bugfix.json'), '{}');
		expect(profileConfigArg('bugfix', TMP)).toBe(path.join(TMP, 'profiles', 'bugfix.json'));
		// `default` too: an authored default.json is honoured over zeroshot’s built-in default.
		fs.writeFileSync(path.join(TMP, 'profiles', 'default.json'), '{}');
		expect(profileConfigArg('default', TMP)).toBe(path.join(TMP, 'profiles', 'default.json'));
		expect(buildZeroshotArgs('in.md', 'out.json', 'default', TMP)).toEqual([
			...BASE,
			'--config',
			path.join(TMP, 'profiles', 'default.json')
		]);
	});

	it('anything that is not a plain name means “no flag”, never a path', () => {
		for (const odd of ['../escape', 'E:/abs/evil.json', '', 'Bug Fix', 'a/b', '-quiet', '--config', '1st']) {
			expect(profileConfigArg(odd, TMP), odd).toBeNull();
		}
	});

	it('the runner passes the item’s profile, and nothing when it has none', async () => {
		const d = freshDb();
		const authoredHome = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-home-'));
		try {
			fs.mkdirSync(path.join(authoredHome, 'profiles'));
			fs.writeFileSync(path.join(authoredHome, 'profiles', 'chore.json'), '{}');
			const runner = okRunner();
			const withProfile = createWorkItem(
				{ title: 'Clean up', spec: 'Remove the dead fixtures folder.', targetProject: TMP, profile: 'chore' },
				d
			);
			await startZeroshotRun(withProfile, { runner, database: d, itemsDir: TMP, home: authoredHome }).done;
			expect(runner.mock.calls[0][0].slice(-2)).toEqual([
				'--config',
				path.join(authoredHome, 'profiles', 'chore.json')
			]);

			const plain = okRunner();
			const legacy = createWorkItem({ title: 'Legacy', spec: 'Filed before profiles existed.', targetProject: TMP }, d);
			await startZeroshotRun(legacy, { runner: plain, database: d, itemsDir: TMP, home: authoredHome }).done;
			expect(plain.mock.calls[0][0]).not.toContain('--config');

			// Nothing authored: the bundled archetype is written into the item's run dir and passed by path.
			const bare = okRunner();
			const emptyHome = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-home-'));
			const feature = createWorkItem(
				{ title: 'Ship it', spec: 'Add the thing and check it.', targetProject: TMP, profile: 'feature' },
				d
			);
			await startZeroshotRun(feature, { runner: bare, database: d, itemsDir: TMP, home: emptyHome }).done;
			const configArg = bare.mock.calls[0][0].at(-1);
			expect(configArg).toBe(path.join(TMP, feature.publicId, 'profile-feature.json'));
			expect(JSON.parse(fs.readFileSync(configArg!, 'utf8')).params.task_type.default).toBe('TASK');
		} finally {
			fs.rmSync(authoredHome, { recursive: true, force: true });
		}
	});
});

// ——— spawn hygiene: the prompt is ONE argv element (regression: cmd.exe split multi-word prompts) ———

/** AC2: 40 words with spaces, double/single quotes, dashes — plus the shell metacharacters of AC3. */
const PROMPT_40_WORDS = [
	'resume',
	'the',
	'settled',
	'cluster',
	'"silent-river-39"',
	'with',
	'--keep-artifacts',
	'and',
	'a',
	'steering',
	'note',
	'about',
	"'quoted",
	"phrases'",
	'`back-ticks`',
	'$vars',
	'ampersands',
	'&',
	'pipes',
	'|',
	'semicolons',
	';',
	'dashes',
	'--flag',
	'must',
	'reach',
	'zeroshot',
	'verbatim',
	'as',
	'one',
	'argument',
	'not',
	'argv',
	'splinters',
	'w31',
	'w32',
	'w33',
	'w34',
	'w35',
	'w36'
].join(' ');

describe('spawn hygiene — the prompt is ONE argv element', () => {
	/** Fixture "CLI": prints its argv (minus node + script) as JSON — ground truth for the child. */
	const writeArgvFixture = (): string => {
		const file = path.join(TMP, 'fake-cli.js');
		fs.writeFileSync(file, 'process.stdout.write(JSON.stringify(process.argv.slice(2)))', 'utf8');
		return file;
	};
	const EMPTY_SPAWN = { status: 0, stdout: '', stderr: '' } as unknown as ReturnType<typeof spawnSync>;

	it('resolveZeroshotEntry reads npm cmd-shims and sh-shims to the real JS entry; null for junk', () => {
		const fixture = writeArgvFixture();
		// cmd-shim shape (as in %APPDATA%\npm\zeroshot.cmd): last .js token is the entry, via %dp0%.
		const cmdShim = path.join(TMP, 'zeroshot.cmd');
		fs.writeFileSync(
			cmdShim,
			[
				'@ECHO off',
				'GOTO start',
				':find_dp0',
				'SET dp0=%~dp0',
				'EXIT /b',
				':start',
				'SETLOCAL',
				'CALL :find_dp0',
				'SET PATHEXT=%PATHEXT:;.JS;=;%',
				'endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\fake-cli.js" %*'
			].join('\r\n'),
			'utf8'
		);
		expect(resolveZeroshotEntry(cmdShim)).toBe(fixture);

		// sh-shim shape (as in the extension-less npm `zeroshot`): $basedir token.
		const shShim = path.join(TMP, 'zeroshot');
		fs.writeFileSync(
			shShim,
			[
				'#!/bin/sh',
				'basedir=$(dirname "$0")',
				'if [ -x "$basedir/node" ]; then',
				'  exec "$basedir/node"  "$basedir/fake-cli.js" "$@"',
				'else',
				'  exec node  "$basedir/fake-cli.js" "$@"',
				'fi'
			].join('\n'),
			'utf8'
		);
		expect(resolveZeroshotEntry(shShim)).toBe(fixture);

		expect(resolveZeroshotEntry(path.join(TMP, 'missing.cmd'))).toBeNull();
		const junk = path.join(TMP, 'junk.cmd');
		fs.writeFileSync(junk, '@echo off\r\necho hello\r\n', 'utf8');
		expect(resolveZeroshotEntry(junk)).toBeNull(); // no .js token -> unresolvable, loud, no shell fallback
	});

	it('a 40-word prompt with quotes and dashes reaches the CLI verbatim as ONE argv element; shell metacharacters stay inert', () => {
		const fixture = writeArgvFixture();
		const r = runZeroshot(['resume', 'silent-river-39', PROMPT_40_WORDS], 5_000, { entry: fixture });
		expect(r.ok, r.stderr).toBe(true);
		expect(JSON.parse(r.stdout) as string[]).toEqual(['resume', 'silent-river-39', PROMPT_40_WORDS]);

		// AC3: a chained command inside the prompt is literal text — nothing executes, nothing lands.
		const injected = runZeroshot(['resume', 'silent-river-39', 'note & echo PWNED > pwned.txt'], 5_000, {
			entry: fixture
		});
		expect(injected.ok, injected.stderr).toBe(true);
		expect((JSON.parse(injected.stdout) as string[])[2]).toBe('note & echo PWNED > pwned.txt');
		expect(fs.existsSync(path.join(TMP, 'pwned.txt'))).toBe(false);
	});

	it('runZeroshot spawns node <entry> with the args array as-is and shell:false — the exact argv the resume surface builds', () => {
		const fixture = writeArgvFixture();
		const spy = vi.mocked(spawnSync);
		spy.mockClear();
		spy.mockImplementationOnce(() => EMPTY_SPAWN);
		const r = runZeroshot(['resume', 'silent-river-39', PROMPT_40_WORDS], 5_000, { entry: fixture });
		expect(r.ok).toBe(true);
		expect(spy).toHaveBeenCalledOnce();
		const [file, argv, opts] = spy.mock.lastCall!;
		expect(file).toBe(process.execPath);
		expect(argv).toEqual([fixture, 'resume', 'silent-river-39', PROMPT_40_WORDS]); // ONE element, verbatim
		expect(opts).toMatchObject({ shell: false, timeout: 5_000 });
	});

	it('an unresolvable CLI entry fails loud with the resolution message — never a shell:true fallback', () => {
		const spy = vi.mocked(spawnSync);
		spy.mockClear();
		const r = runZeroshot(['resume', 'silent-river-39', PROMPT_40_WORDS], 5_000, {
			entry: path.join(TMP, 'missing.js')
		});
		expect(r).toMatchObject({ ok: false, stdout: '', stderr: expect.stringContaining('could not be resolved') });
		expect(spy).not.toHaveBeenCalled();
	});
});
