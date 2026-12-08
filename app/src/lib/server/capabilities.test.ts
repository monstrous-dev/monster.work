import { describe, expect, it, vi } from 'vitest';
import {
	CAPABILITY_CACHE_MS,
	PROBE_TIMEOUT_MS,
	buildCapabilityReport,
	getCapabilityReport,
	probeVersion,
	resetCapabilityCache,
	type CapabilityDeps
} from '$lib/server/capabilities';
import type { CapabilityCheck, CapabilityReport, PiStatus } from '$lib/types';

// ——— the system check, with every probe injected: no PATH, no ~/.monster.work, no pi runtime ———

const pi: PiStatus = {
	agentDir: 'E:/home/pi-agent',
	authPath: 'E:/home/pi-agent/auth.json',
	modelsPath: 'E:/home/pi-agent/models.json',
	authenticated: true,
	model: 'anthropic/claude-sonnet-4-5',
	error: null,
	warnings: []
};

/** A healthy machine, as data. Every probe is a vi.fn so the test can see what was asked. */
function healthy(over: Partial<CapabilityDeps> = {}) {
	return {
		now: () => Date.parse('2026-12-03T16:00:00.000Z'),
		platform: 'win32',
		arch: 'x64',
		nodeVersion: 'v24.15.0',
		host: '127.0.0.1',
		port: 47190,
		appOrigin: 'https://app.monster.work',
		home: 'E:/home',
		dbPath: 'E:/home/monster.db',
		gitVersion: vi.fn(async () => 'git version 2.54.0.windows.1'),
		zeroshotVersion: vi.fn(async () => '7.0.1'),
		piCliVersion: vi.fn(async () => '1.8.0'),
		pi: vi.fn(async (): Promise<PiStatus> => pi),
		ledger: vi.fn(() => ({ ok: true, workItems: 12 })),
		pairingTokenPresent: vi.fn(() => true),
		...over
	};
}

/** The row with this key — detail is `string | null` on the real type, so the assertions see exactly what the API emits. */
const byKey = (r: Pick<CapabilityReport, 'checks'>, key: string): CapabilityCheck =>
	r.checks.find((c) => c.key === key)!;

describe('buildCapabilityReport — the table', () => {
	it('a healthy machine is all green, with every probe asked once and the time stamped', async () => {
		const deps = healthy();
		const r = await buildCapabilityReport(deps);
		expect(r.ok).toBe(true);
		expect(r.generatedAt).toBe('2026-12-03T16:00:00.000Z');
		expect(r.checks.map((c) => c.key)).toEqual([
			'node',
			'platform',
			'git',
			'zeroshot',
			'pi',
			'pi-cli',
			'db',
			'app-origin',
			'pairing',
			'port'
		]);
		expect(r.checks.every((c) => c.ok)).toBe(true);
		for (const probe of [
			'gitVersion',
			'zeroshotVersion',
			'piCliVersion',
			'pi',
			'ledger',
			'pairingTokenPresent'
		] as const) {
			expect(deps[probe]).toHaveBeenCalledTimes(1);
		}
		expect(byKey(r, 'git').detail).toBe('git version 2.54.0.windows.1 on PATH');
		expect(byKey(r, 'db').detail).toBe('12 work items · readable');
		expect(byKey(r, 'port').detail).toBe('127.0.0.1:47190');
		expect(byKey(r, 'pi').detail).toContain('anthropic/claude-sonnet-4-5');
	});

	it('each missing piece is a red row that says what to do — and ok is false', async () => {
		const r = await buildCapabilityReport(
			healthy({
				nodeVersion: 'v20.11.0',
				gitVersion: vi.fn(async () => null),
				zeroshotVersion: vi.fn(async () => null),
				piCliVersion: vi.fn(async () => null),
				appOrigin: null,
				ledger: vi.fn(() => ({ ok: false, workItems: 0, error: 'database is locked' })),
				pairingTokenPresent: vi.fn(() => false)
			})
		);
		expect(r.ok).toBe(false);
		expect(byKey(r, 'node').ok).toBe(false);
		expect(byKey(r, 'node').detail).toBe('v20.11.0 — needs 22 or newer');
		expect(byKey(r, 'git')).toMatchObject({ ok: false, detail: 'not on PATH' });
		expect(byKey(r, 'zeroshot')).toMatchObject({ ok: false, detail: expect.stringContaining('npm i -g') });
		expect(byKey(r, 'pi-cli')).toMatchObject({ ok: false, detail: expect.stringContaining('optional') });
		expect(byKey(r, 'db')).toMatchObject({ ok: false, detail: 'database is locked' });
		expect(byKey(r, 'app-origin')).toMatchObject({ ok: false, detail: expect.stringContaining('not set') });
		expect(byKey(r, 'pairing')).toMatchObject({ ok: false, detail: expect.stringContaining('first boot') });
		// Informational rows stay green whatever the machine looks like.
		expect(byKey(r, 'platform').ok).toBe(true);
		expect(byKey(r, 'port').ok).toBe(true);
	});

	it('a probe that throws is a red row, never a rejected report', async () => {
		const r = await buildCapabilityReport(
			healthy({
				gitVersion: vi.fn(async () => {
					throw new Error('spawn git ENOENT');
				}),
				pi: vi.fn(async () => {
					throw new Error('ModelRuntime exploded');
				}),
				ledger: vi.fn(() => {
					throw new Error('SQLITE_CANTOPEN');
				}),
				pairingTokenPresent: vi.fn(() => {
					throw new Error('no such table: settings');
				})
			})
		);
		expect(r.ok).toBe(false);
		expect(byKey(r, 'git')).toMatchObject({ ok: false, detail: 'not on PATH' });
		expect(byKey(r, 'pi').detail).toBe('ModelRuntime exploded');
		expect(byKey(r, 'db').detail).toBe('SQLITE_CANTOPEN');
		expect(byKey(r, 'pairing').ok).toBe(false);
	});

	it('sync probes (the real zeroshot one) are accepted too', async () => {
		const r = await buildCapabilityReport(healthy({ zeroshotVersion: vi.fn(() => '7.0.1') }));
		expect(byKey(r, 'zeroshot')).toMatchObject({ ok: true, detail: '7.0.1 on PATH' });
	});

	it('never carries the pairing token — only whether one exists', async () => {
		const r = await buildCapabilityReport(
			healthy({ pairingTokenPresent: vi.fn(() => true), ledger: vi.fn(() => ({ ok: true, workItems: 1 })) })
		);
		expect(JSON.stringify(r)).not.toMatch(/uuid|[0-9a-f]{8}-[0-9a-f]{4}-/i);
		expect(byKey(r, 'pairing').detail).toBe('present — shown on Settings');
		expect(byKey(r, 'db').detail).toBe('1 work item · readable');
	});
});

describe('getCapabilityReport — the 30 s cache', () => {
	it('builds once for concurrent and repeated callers, again when fresh, again after 30 s', async () => {
		resetCapabilityCache();
		let t = 1_000_000;
		const now = () => t;
		// Shaped like a real build (buildCapabilityReport stamps platform and cached: false) — the test only
		// reads identity and call counts, never these fields.
		const build = vi.fn(async (): Promise<CapabilityReport> => ({
			ok: true,
			platform: 'win32 x64',
			checks: [],
			generatedAt: new Date(t).toISOString(),
			cached: false
		}));

		const [a, b] = await Promise.all([getCapabilityReport({ now, build }), getCapabilityReport({ now, build })]);
		expect(a).toBe(b); // one build shared by the two in-flight callers
		await getCapabilityReport({ now, build });
		expect(build).toHaveBeenCalledTimes(1);

		const fresh = await getCapabilityReport({ now, build, fresh: true });
		expect(build).toHaveBeenCalledTimes(2);
		expect(fresh).not.toBe(a);

		t += CAPABILITY_CACHE_MS - 1;
		await getCapabilityReport({ now, build });
		expect(build).toHaveBeenCalledTimes(2); // still inside the window
		t += 2;
		await getCapabilityReport({ now, build });
		expect(build).toHaveBeenCalledTimes(3); // expired
		resetCapabilityCache();
	});
});

describe('probeVersion — a real timeboxed spawn', () => {
	it('reads a version from a real process and bounds the probe at 2 s', async () => {
		expect(PROBE_TIMEOUT_MS).toBe(2_000);
		const v = await probeVersion(process.execPath, ['--version']);
		expect(v).toMatch(/^v\d+\.\d+\.\d+/);
	});

	// Four real spawns run back to back (three node launches and a kill); on Windows under load that
	// alone can pass vitest's default 5 s. The deadline mechanism is not what needs the headroom —
	// it runs on fake timers below — the process creation is.
	it('null for a missing binary, a non-zero exit, a silent one, or one that hangs past the deadline', async () => {
		expect(await probeVersion('definitely-not-a-binary-xyz')).toBeNull();
		expect(await probeVersion(process.execPath, ['-e', 'process.exit(3)'])).toBeNull();
		expect(await probeVersion(process.execPath, ['-e', ''])).toBeNull();
		// The deadline is the mechanism under test, so the clock is ours: the hanging child is real,
		// and the probe settles the instant its deadline passes — never a wall-clock bound that a
		// loaded machine's process creation can miss (the hang itself is 10 s).
		vi.useFakeTimers();
		try {
			const pending = probeVersion(process.execPath, ['-e', 'setTimeout(() => {}, 10_000)'], 300);
			let settled = false;
			void pending.then(() => (settled = true));
			await vi.advanceTimersByTimeAsync(299);
			expect(settled).toBe(false); // still inside the deadline
			await vi.advanceTimersByTimeAsync(1);
			await expect(pending).resolves.toBeNull(); // cut at the deadline
		} finally {
			vi.useRealTimers();
		}
	}, 20_000);
});
