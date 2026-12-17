import type { Handle } from '@sveltejs/kit';
import { building, dev } from '$app/environment';
import { closeDb, db, reconcileOrphanRuns } from '$lib/server/db';
import { env } from '$lib/server/env';
import { gateRequest, tokenFromQuery } from '$lib/server/gate';
import { getPairingToken } from '$lib/server/pairing';
import { disposeAllSessions, forkItemSessionToProject } from '$lib/server/pi';
import { disposeDirectSessions, migrateDirectSessionFiles } from '$lib/server/direct';
import { publish } from '$lib/server/chat';
import { publishHomeEvent } from '$lib/server/home';
import { startProcessor, stopProcessor } from '$lib/server/processor';
import { startSfeSweep, stopSfeSweep } from '$lib/server/sfe-jobs';
import { seedDemo } from '$lib/server/seed-demo';
import { writeRecapForRun } from '$lib/server/recap';
import { resetWorkTypeChat } from '$lib/server/work-type-graphs';
import { setRecapWriter, setRunEventSink } from '$lib/server/run-support';
import { resumeInterruptedPiRuns, stopAllPiRuns } from '$lib/server/pirun';
import { setSessionHandoffWriter } from '$lib/server/workitems';

// ——— The W3 seam (ADR-0017): every browser-origin request is gated; same-origin local traffic is not ———
// The rules live in gate.ts (pure, unit-tested); this hook maps decisions onto HTTP:
//   421 non-loopback Host · 403 Origin not APP_ORIGIN · 401 token missing/wrong (readable by the
//   allowed origin so the hosted SPA can re-pair) · OPTIONS answered with the CORS + private-
//   network headers · /healthz public (liveness only). Security headers on everything (stack prefs §16).
// A same-origin request from the app's own page (Origin == http://127.0.0.1:<port>) passes untouched.

const SECURITY_HEADERS: Readonly<Record<string, string>> = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin'
};

// DELETE is on the list: the hosted SPA's Unregister button calls DELETE /api/projects/<id>
// cross-origin, and a methods list without it fails the preflight (2026-12-10, "Failed to fetch"
// on the projects page).
const CORS_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
// x-monster-ui: the webapp's own polls carry it — the browser presence signal (ADR-0010 presence).
const CORS_HEADERS = 'content-type, x-monster-token, x-monster-ui';

function cors(origin: string, withRequestHeaders: boolean): Record<string, string> {
	const h: Record<string, string> = {
		'Access-Control-Allow-Origin': origin,
		Vary: 'Origin',
		'Access-Control-Allow-Private-Network': 'true'
	};
	if (withRequestHeaders) {
		h['Access-Control-Allow-Methods'] = CORS_METHODS;
		h['Access-Control-Allow-Headers'] = CORS_HEADERS;
	}
	return h;
}

const PUBLIC_CORS: Record<string, string> = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, OPTIONS',
	'Access-Control-Allow-Private-Network': 'true'
};

function withHeaders(res: Response, headers: Record<string, string>): Response {
	for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
	return res;
}

const jsonError = (status: number, error: string) =>
	new Response(JSON.stringify({ error }), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

const noContent = () => new Response(null, { status: 204 });

export const handle: Handle = async ({ event, resolve }) => {
	// Build-time rendering (prerendering, adapter-static's fallback page) is not network traffic: no
	// browser, no Host to check. The seam guards the running server only.
	if (building) return withHeaders(await resolve(event), SECURITY_HEADERS);
	// kit's own SSR fetch (a load function calling fetch('/api/…')) re-enters the server directly, not
	// over the network, and carries no Host header. It inherits the outer request's verdict.
	if (event.isSubRequest) return withHeaders(await resolve(event), SECURITY_HEADERS);

	const req = event.request;
	const origin = req.headers.get('origin');
	const decision = gateRequest({
		method: req.method,
		path: event.url.pathname,
		host: req.headers.get('host'),
		origin,
		appOrigin: env.appOrigin,
		port: env.port,
		// Pages are served in dev and in the e2e build (MONSTER_LOCAL_UI) only; the real server is API-only.
		localUi: dev || env.localUi,
		token:
			req.headers.get('x-monster-token') ??
			// EventSource cannot set headers: the chat stream alone may present it as ?token=.
			tokenFromQuery(req.method, event.url.pathname, event.url.searchParams),
		// Only touch the stored token when a browser origin is in play — never for same-origin traffic.
		expectedToken: origin ? getPairingToken() : null
	});

	switch (decision.kind) {
		case 'public': {
			const headers = { ...SECURITY_HEADERS, ...PUBLIC_CORS };
			if (req.method === 'OPTIONS') return withHeaders(noContent(), headers);
			return withHeaders(await resolve(event), headers);
		}
		case 'pass':
			return withHeaders(await resolve(event), SECURITY_HEADERS);
		case 'preflight': {
			return withHeaders(noContent(), {
				...SECURITY_HEADERS,
				...cors(decision.origin, true),
				'Access-Control-Max-Age': '600'
			});
		}
		case 'cors':
			return withHeaders(await resolve(event), { ...SECURITY_HEADERS, ...cors(decision.origin, true) });
		case 'no-ui': {
			// No local frontend (user decision 2026-12-08): the UI lives at the hosted app. A browser
			// that lands here (an old bookmark, a typed URL) is sent there; anything else gets a 404.
			if (req.method === 'GET' || req.method === 'HEAD') {
				const target = (env.appOrigin ?? 'https://app.monster.work') + event.url.pathname + event.url.search;
				return withHeaders(new Response(null, { status: 302, headers: { location: target } }), SECURITY_HEADERS);
			}
			return withHeaders(jsonError(404, 'no local UI — open https://app.monster.work'), SECURITY_HEADERS);
		}
		case 'reject': {
			const headers: Record<string, string> = { ...SECURITY_HEADERS };
			// The allowed origin must be able to READ the 401 — ADR-0017: the SPA re-pairs on any 401.
			// A disallowed origin (403) or a wrong Host (421) gets no CORS headers at all: fail closed.
			if (decision.readable && origin) Object.assign(headers, cors(origin, false));
			return withHeaders(jsonError(decision.status, decision.error), headers);
		}
	}
};

// ——— Boot (the local server only; a static build never runs this) ———
/** The seam's Host check assumes the server is reachable on loopback alone. adapter-node reads HOST itself (unset = every interface), so a bare `node build` must not slip onto the LAN: refuse to boot. */
export function assertLoopbackBinding(host: string | undefined): void {
	if (host === '127.0.0.1' || host === 'localhost' || host === '::1') return;
	throw new Error(
		`[monster.work] refusing to start: HOST=${host ?? '(unset)'} is not loopback. Use \`npm start\` (scripts/start.mjs binds 127.0.0.1), or set HOST=127.0.0.1.`
	);
}

if (!building && !dev) {
	assertLoopbackBinding(process.env.HOST);
	const database = db();
	getPairingToken(database);
	// the demo ships with the app: a real folder, a project, backlog items and sessions — unless
	// the tests/e2e asked for a bare ledger via MONSTER_NO_DEMO.
	if (!env.noDemo) seedDemo(database);
	const orphans = reconcileOrphanRuns(database);
	// Interrupted pi graph walks whose session files survived continue exactly where they stopped
	// (the walker is restored from the receipt; the worker session continues via forkFrom).
	const resumed = resumeInterruptedPiRuns(database);
	if (resumed > 0) console.log(`[monster.work] resumed ${resumed} interrupted pi walk${resumed === 1 ? '' : 's'}`);
	if (orphans > 0) console.warn(`[monster.work] ${orphans} run(s) were interrupted by a restart and have been failed.`);
	// The shared pi session store (2026-12-10): legacy direct-session files move into pi's native
	// per-project store once, on boot, before anything can open a session.
	const migratedSessions = migrateDirectSessionFiles();
	if (migratedSessions > 0) {
		console.warn(`[monster.work] ${migratedSessions} direct session file(s) moved into pi's native session store.`);
	}
	// The background processor (ADR-0010): classify, queue, start one run at a time — unless the
	// test seam MONSTER_NO_PROCESSOR keeps it off. It never starts a second run behind a gate.
	startProcessor();
	// Background SFE sweep (2026-12-15): when the SFE tool is on, quietly refresh stale project
	// maps on a timer (the processor-test seam keeps it off in e2e).
	if (!env.noProcessor) startSfeSweep(database);
	wireShutdown();
}

// A settled run gets its hamster recap (ADR-0014). Wired here, at module load, so the engines
// never import the pi runtime; in tests the writer stays unset and runs simply get no recap.
if (!building) setRecapWriter((runId, database) => writeRecapForRun(runId, database));

// The session hand-off writer (2026-12-10): when a work item lands done, its conversation forks
// into pi's native per-project store. Wired here so workitems.ts never imports the pi runtime —
// same pattern as the recap writer above.
if (!building) setSessionHandoffWriter(forkItemSessionToProject);

// The workbench's run-event sink (spec §9): live log lines and settled outcome cards flow
// into the item conversation, and the settle also lands on the home canvas. Wired at module
// load with the recap writer, so the engine never imports the hubs.
if (!building) {
	setRunEventSink({
		onRunLog: (publicId, runId, line) => publish(publicId, { type: 'run-log', runId, line }),
		onRunSettled: (publicId, run) => {
			publish(publicId, { type: 'run', run });
			publishHomeEvent({ type: 'run', run });
		}
	});
}

/** Ctrl+C / SIGTERM: stop every live cluster by its recorded pid, dispose the pi sessions, close the ledger, exit. Guarded against dev HMR re-evaluation. */
function wireShutdown(): void {
	const g = globalThis as { __monsterShutdownWired?: boolean };
	if (g.__monsterShutdownWired) return;
	g.__monsterShutdownWired = true;
	let closing = false;
	const shutdown = () => {
		if (closing) return;
		closing = true;
		// Stop the processor first: no new run may start while the ledger is being closed.
		try {
			stopProcessor();
		} catch {
			/* its timer is unref'd — nothing keeps the process alive on its own */
		}
		try {
			stopSfeSweep();
		} catch {
			/* ditto */
		}
		try {
			disposeAllSessions();
		} catch {
			/* a session that refuses to let go is dropped with the process */
		}
		try {
			disposeDirectSessions();
		} catch {
			/* ditto */
		}
		try {
			resetWorkTypeChat(); // the work-type process chats' live sessions, if any
		} catch {
			/* ditto */
		}
		try {
			stopAllPiRuns('server shutdown');
		} catch {
			/* the ledger keeps whatever was written last */
		}
		try {
			closeDb();
		} catch {
			/* already closed */
		}
		process.exit(0);
	};
	process.on('SIGINT', shutdown);
	process.on('SIGTERM', shutdown);
}
