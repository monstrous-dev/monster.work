---
type: Entity
title: "scripts/start.mjs"
description: "The always-up entry point of monster.work: a single-instance guard runs before anything binds — already-us opens the browser and exits 0, a foreign listener is named (pid via netstat) and start refuses with exit 1, a free port serves the built app on 127.0.0.1:5190."
tags: [monster.work, server, startup, single-instance, always-up]
timestamp: "2026-12-03T20:20:51.696Z"
resource: scripts/start.mjs
---

# scripts/start.mjs

The manual start of the built local server — and, since ADR-0022, the **always-up entry point**: the Startup .vbs runs it at every logon and `monster://` spawns it on click, so it must be safe to run while a copy is already up.

## Details

- **Single-instance guard, before anything binds** (exported `guard()`): probe `GET /healthz`.
  - Answers 200 with `service === 'monster.work'` → open the browser at the running copy, exit 0 (a second start is a no-op, never an EADDRINUSE crash).
  - Anything else answers (foreign service, non-JSON page, hung socket with a netstat listener) → `foreignMessage()` names the listening pid (`findPortOwner`: netstat -ano on Windows, lsof elsewhere) and exit 1. The script **kills nothing** — stopping a foreign process (chief: /chief-stop) is the user's call.
  - Connection refused, or a hang with nothing listening → port free → serve.
- **Pure helpers**, exported for `src/lib/server/start.test.ts` with injected fetch/netstat/spawn (no test starts a server or runs netstat): `probeInstance`, `decide`, `parseNetstatListening`, `findPortOwner`, `foreignMessage`, `guard`. The probe URL, `.env` load and browser open come from [[../entities/launch-mjs|launch.mjs]] so the two entry points cannot disagree.
- **Flow only when invoked directly** (realpath comparison of argv[1] vs import.meta.url); importing it touches nothing.
- **Boot order**: `loadDotEnv()` first (never overrides set vars), then `HOST ??= '127.0.0.1'`, `PORT ??= '5190'`, then `import('../build/index.js')` — the built adapter-node app, so no dev server involved.
- Probe error classification accepts only **string** codes (`cause.code === 'ECONNREFUSED'` → refused); a DOMException's numeric `.code` (23 = TimeoutError) must never classify — see [[../learnings/domexception-code-numeric|the DOMException learning]].

## Related

- [[../entities/install-autostart-mjs|install-autostart.mjs]] — the Startup .vbs that runs this at logon.
- [[../entities/launch-mjs|launch.mjs]] — the monster:// handler that spawns this on click; shared probe/browser helpers live there.
- [[../learnings/always-up-server-job-object-wmi|Job-object learning]] — why an in-session `npm start` server is session-bound and the WMI launch recipe used for the cutover.
