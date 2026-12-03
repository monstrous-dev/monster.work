---
type: Entity
title: "scripts/launch.mjs"
description: "The target of the monster:// protocol handler: probe /healthz (2 s) — up opens the browser; down starts `node scripts/start.mjs` detached with output appended to $MONSTER_WORK_HOME/logs/server.log, polls up to 30 s, then opens the browser."
tags: [monster.work, launcher, protocol-handler, monster://]
timestamp: "2026-12-03T20:20:51.696Z"
resource: scripts/launch.mjs
---

# scripts/launch.mjs

The target of the `monster://` URL protocol (ADR-0022): `node scripts/launch.mjs [monster://launch[/path]]`.

## Details

- **Flow**: probe `http://127.0.0.1:<PORT>/healthz` (2 s timeout) → 200 opens the browser, done. Else spawn [[../entities/start-mjs|start.mjs]] detached + hidden, stdout/stderr appended to `$MONSTER_WORK_HOME/logs/server.log`, poll /healthz for up to 30 s (`waitForHealth`, each probe individually timeboxed), then open the browser and exit 0.
- **targetPath()**: `monster://launch` → `/`, `monster://launch/<safe path>` → that path (regex-validated `[A-Za-z0-9_-/]` only); anything else falls back to `/`.
- **House rules**: never kills anything — a taken port means "already running", decided by the probe, not by us; two racing Launch clicks are harmless (the second child dies of EADDRINUSE while the first answers). The spawned child is detached, hidden, unref'd; a spawn failure degrades to a log message.
- **Shared helpers** consumed by start.mjs so the entry points cannot disagree: `resolveTarget()` (PORT default 5190, HOST default 127.0.0.1, home default `~/.monster.work`), `loadDotEnv()`, `openBrowser()` (cmd.exe `/c start` on Windows — no shell needed, empty title keeps `start` from eating the URL), `PROBE_TIMEOUT_MS`.
- Pure helpers (`probeHealth`, `waitForHealth`, `targetPath`, `openBrowserCommand`, …) are driven by `src/lib/server/launch.test.ts` with mocked fetch/spawn — no test starts a real server or browser.

## Related

- [[../entities/install-launcher-mjs|install-launcher.mjs]] — registers this script as the `monster://` open command.
- [[../entities/start-mjs|start.mjs]] — the server it spawns.
