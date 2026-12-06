import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	RUN_TIMEOUT_MS,
	buildZeroshotArgs,
	composeSpec,
	liveRunCount,
	profileConfigArg,
	resolveCwd,
	startZeroshotRun,
	stopAllRuns,
	type RunOptions,
	type ZeroshotRunner,
	writeBundledProfile
} from '$lib/server/zeroshot';
import { createWorkItem, getWorkItemByPublicId } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';
import type { WorkItem } from '$lib/types';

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
		expect(md).toContain('Finish with a short summary');
		expect(composeSpec({ publicId: 'pub-1', title: 't', spec: 's', targetProject: null })).toContain('(none');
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
