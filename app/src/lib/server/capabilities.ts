import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { db } from '$lib/server/db';
import { env } from '$lib/server/env';
import { hasPairingToken } from '$lib/server/pairing';
import { piPaths, piStatus } from '$lib/server/pi';
import { probeZeroshot } from '$lib/server/zeroshot';
import type { CapabilityCheck, CapabilityReport, PiStatus } from '$lib/types';

// ——— The system check: "is everything installed?" (GET /api/capabilities) ———
// One report from a handful of cheap probes, every one timeboxed at 2 s, cached in memory for
// 30 s so the inbox strip and the settings card never make the server spawn processes in a loop.
// The report is built from injected probes so the table below is unit-tested without touching
// PATH, ~/.monster.work or the pi runtime. It never carries the pairing token — only whether
// one exists.

export const PROBE_TIMEOUT_MS = 2_000;
export const CAPABILITY_CACHE_MS = 30_000;

export interface LedgerState {
	ok: boolean;
	workItems: number;
	error?: string;
}

/** Every probe the report needs. All injectable; the defaults read the real machine. */
export interface CapabilityDeps {
	now?: () => number;
	platform?: string;
	arch?: string;
	nodeVersion?: string;
	host?: string;
	port?: number;
	appOrigin?: string | null;
	home?: string;
	dbPath?: string;
	/** `git --version` on PATH, or null. */
	gitVersion?: () => string | null | Promise<string | null>;
	/** The zeroshot CLI's version, or null. */
	zeroshotVersion?: () => string | null | Promise<string | null>;
	/** `pi --version` on PATH (best-effort), or null. */
	piCliVersion?: () => string | null | Promise<string | null>;
	/** The in-process pi runtime's credential state. */
	pi?: () => PiStatus | Promise<PiStatus>;
	ledger?: () => LedgerState;
	pairingTokenPresent?: () => boolean;
}

/** Kill only the process this module recorded — never a hunt, never by image name. */
function killRecorded(pid: number | undefined): void {
	if (!pid) return;
	try {
		if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
		else process.kill(pid, 'SIGTERM');
	} catch {
		/* already gone */
	}
}

/** cmd.exe does not quote for us: a path with a space must be quoted, a quote doubled (as zeroshot.ts does for argv). */
function quoteForCmd(a: string): string {
	return /\s/.test(a) ? `"${a.replace(/"/g, '""')}"` : a;
}

/**
 * `<bin> --version` on PATH, timeboxed. Null when the binary is missing, fails, prints nothing
 * or hangs past the deadline. Same Windows hygiene as zeroshot.ts: the npm `.cmd` shims
 * (zeroshot.cmd, pi.cmd) go through cmd.exe (shell:true), the window stays hidden, and only the
 * recorded pid is ever killed.
 */
export function probeVersion(
	bin: string,
	args: string[] = ['--version'],
	timeoutMs = PROBE_TIMEOUT_MS
): Promise<string | null> {
	return new Promise((resolve) => {
		const shell = process.platform === 'win32';
		// Through cmd.exe the command is one string (no argv array: Node's DEP0190) — every piece quoted.
		const command = [bin, ...args].map(quoteForCmd).join(' ');
		let child: ChildProcess;
		try {
			child = shell
				? spawn(command, { shell: true, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
				: spawn(bin, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
		} catch {
			resolve(null);
			return;
		}
		let out = '';
		let settled = false;
		const finish = (v: string | null) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			resolve(v);
		};
		const timer = setTimeout(() => {
			// resolve first, then kill: on win32 killRecorded is a synchronous taskkill, and the
			// probe's deadline must not wait for it (gauntlet r3 — the deadline bound the probe)
			finish(null);
			killRecorded(child.pid);
		}, timeoutMs);
		child.stdout?.on('data', (c: Buffer) => {
			out += c.toString();
		});
		child.on('error', () => finish(null));
		child.on('close', (code) => finish(code === 0 && out.trim() !== '' ? out.trim() : null));
	});
}

/** The ledger: readable, and how many live work items it holds. Never throws. */
function ledgerState(database: DatabaseSync | null = null): LedgerState {
	try {
		const d = database ?? db();
		d.prepare('SELECT 1').get();
		const row = d.prepare('SELECT COUNT(*) AS n FROM work_items WHERE deletedAt IS NULL').get() as
			{ n?: number } | undefined;
		return { ok: true, workItems: Number(row?.n ?? 0) };
	} catch (e) {
		return { ok: false, workItems: 0, error: e instanceof Error ? e.message : String(e) };
	}
}

function defaults(): Required<CapabilityDeps> {
	return {
		now: Date.now,
		platform: process.platform,
		arch: process.arch,
		nodeVersion: process.version,
		host: env.host,
		port: env.port,
		appOrigin: env.appOrigin,
		home: env.home,
		dbPath: env.dbPath,
		gitVersion: () => probeVersion('git'),
		zeroshotVersion: () => probeZeroshot(),
		piCliVersion: () => probeVersion('pi'),
		pi: () => piStatus(),
		ledger: () => ledgerState(),
		pairingTokenPresent: () => hasPairingToken()
	};
}

function defined<T extends object>(o: T): Partial<T> {
	return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** A probe may be sync or async and may throw either way: everything settles to a value or the fallback. */
function settle<T>(probe: () => T | Promise<T>, fallback: (e: unknown) => T): Promise<T> {
	return Promise.resolve().then(probe).catch(fallback);
}

/**
 * Build the report. Probes that can run together do (git · zeroshot · pi CLI · pi runtime), so
 * the worst case is one 2 s timeout, not four. Never throws: a failing probe is a red row.
 */
export async function buildCapabilityReport(deps: CapabilityDeps = {}): Promise<CapabilityReport> {
	const d: Required<CapabilityDeps> = { ...defaults(), ...defined(deps) };
	const [git, zeroshot, piCli, pi] = await Promise.all([
		settle(
			() => d.gitVersion(),
			() => null
		),
		settle(
			() => d.zeroshotVersion(),
			() => null
		),
		settle(
			() => d.piCliVersion(),
			() => null
		),
		settle(
			() => d.pi(),
			(e) => piBroken(e instanceof Error ? e.message : String(e))
		)
	]);
	const ledger = safeLedger(d.ledger);
	const pairing = safePairing(d.pairingTokenPresent);
	const auth = authFile(d.home);

	const nodeMajor = Number(/^v(\d+)/.exec(d.nodeVersion)?.[1] ?? 0);
	const checks: CapabilityCheck[] = [
		{ key: 'node', label: 'Node.js', ok: nodeMajor >= 22, detail: `${d.nodeVersion} — needs 22 or newer` },
		{ key: 'platform', label: 'Platform', ok: true, detail: `${d.platform} ${d.arch}` },
		{ key: 'git', label: 'git', ok: git !== null, detail: git ? `${git} on PATH` : 'not on PATH' },
		{
			key: 'zeroshot',
			label: 'zeroshot CLI',
			ok: zeroshot !== null,
			detail: zeroshot
				? `${zeroshot} on PATH`
				: 'not on PATH — npm i -g @the-open-engine/zeroshot (work items cannot run without it)'
		},
		{
			key: 'pi',
			label: 'pi credentials',
			ok: pi.authenticated,
			detail: pi.error
				? pi.error
				: pi.authenticated
					? `authenticated · ${pi.model} · auth.json ${auth.bytes} B`
					: auth.exists
						? `auth.json is the empty template (${auth.bytes} B) — add a provider key, see Settings`
						: 'not authenticated — no auth.json under ~/.monster.work/pi-agent yet'
		},
		{
			key: 'pi-cli',
			label: 'pi CLI',
			ok: piCli !== null,
			detail: piCli
				? `${piCli} on PATH`
				: 'not on PATH — optional: pi sessions need it to file work, the embedded runtime does not'
		},
		{
			key: 'db',
			label: 'Ledger',
			ok: ledger.ok,
			detail: ledger.ok
				? `${ledger.workItems} work item${ledger.workItems === 1 ? '' : 's'} · readable`
				: (ledger.error ?? 'unreadable')
		},
		{
			key: 'app-origin',
			label: 'Hosted app origin',
			ok: d.appOrigin !== null,
			detail: d.appOrigin ?? 'not set — the hosted app cannot reach this server; local use is unaffected'
		},
		{
			key: 'pairing',
			label: 'Pairing token',
			ok: pairing.ok,
			detail: pairing.ok ? 'present — shown on Settings' : 'missing — generated at first boot'
		},
		{ key: 'port', label: 'Port', ok: true, detail: `${d.host}:${d.port}` }
	];
	return {
		ok: checks.every((c) => c.ok),
		platform: `${d.platform} ${d.arch}`,
		checks,
		generatedAt: new Date(d.now()).toISOString(),
		cached: false
	};
}

function authFile(home: string): { exists: boolean; bytes: number } {
	try {
		return { exists: true, bytes: fs.statSync(piPaths(home).authPath).size };
	} catch {
		return { exists: false, bytes: 0 };
	}
}

function piBroken(message: string): PiStatus {
	return {
		agentDir: '',
		authPath: '',
		modelsPath: '',
		authenticated: false,
		model: null,
		error: message,
		warnings: []
	};
}

function safeLedger(probe: Required<CapabilityDeps>['ledger']): LedgerState {
	try {
		return probe();
	} catch (e) {
		return { ok: false, workItems: 0, error: e instanceof Error ? e.message : String(e) };
	}
}

function safePairing(probe: Required<CapabilityDeps>['pairingTokenPresent']): { ok: boolean } {
	try {
		return { ok: probe() };
	} catch {
		return { ok: false };
	}
}

let cache: { at: number; report: CapabilityReport } | null = null;
let inflight: Promise<CapabilityReport> | null = null;

/**
 * The report, from the cache when it is under 30 s old. Concurrent callers share one build;
 * `fresh` bypasses the cache (the settings card's Re-check) and still dedupes.
 */
export async function getCapabilityReport(
	opts: { fresh?: boolean; now?: () => number; build?: () => Promise<CapabilityReport> } = {}
): Promise<CapabilityReport> {
	const now = opts.now ?? Date.now;
	if (!opts.fresh && cache && now() - cache.at < CAPABILITY_CACHE_MS) return { ...cache.report, cached: true };
	if (!inflight) {
		inflight = (opts.build ?? (() => buildCapabilityReport()))()
			.then((report) => {
				cache = { at: now(), report };
				return report;
			})
			.finally(() => {
				inflight = null;
			});
	}
	return inflight;
}

/** Forget the cached report (tests). */
export function resetCapabilityCache(): void {
	cache = null;
	inflight = null;
}
