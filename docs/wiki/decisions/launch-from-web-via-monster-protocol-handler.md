---
type: Decision
title: "Launch-from-web via monster:// protocol handler"
description: The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app: probe /healthz, start the server detached if down, open the browser.
tags: [launch, protocol-handler, frontend, installer, adr, adr-0022]
resource: app/scripts/launch.mjs
timestamp: "2026-12-04T10:45:00.000Z"
---

# Launch-from-web via monster:// protocol handler

A custom `monster://` URL protocol lets the Doorway website's **Launch monster.work** button start the local app from the browser. The browser prompts for permission once; the launcher opens the app, starting the server first if needed.

## Registration (app/scripts/install-launcher.mjs)

- `npm run install-launcher` writes `HKCU\Software\Classes\monster` for the current user (`node.exe launch.mjs "%1"`). HKCU only — no admin; idempotent (`/f` on every `reg add`), so re-running after a move or a Node upgrade just refreshes the command.
- Uninstall is `reg delete HKCU\Software\Classes\monster /f`. The registration is data-driven (`registration()` returns the writes), so `launch.test.ts` asserts the exact registry payload without touching the registry. Non-Windows prints "use npm start".

## The handler (app/scripts/launch.mjs)

- `monster://launch` → open the app root; `monster://launch/<safe path>` → that path; anything else → `/`.
- Probe `http://127.0.0.1:<PORT>/healthz` (2 s). 200 → open the browser, done. Else start `scripts/start.mjs` detached (output appended to `<home>/logs/server.log`) and poll /healthz for up to 30 s, then open. It loads `app/.env` itself (`DOTENV_CONFIG_PATH`), so PORT/HOST/APP_ORIGIN come from the same file the server reads.
- Every outcome is noted to `<home>/logs/launch.log` (already up / spawn failed / timeout + pid / up after N ms). A timeout diagnosis distinguishes "port taken but /healthz did not answer" (`portTakenInLog`) from a plain 30 s silence — both still open the browser and exit 1, never killing anything.
- House rules: the script never kills anything — a taken port means "already running" (two racing Launch clicks are harmless; the loser dies of EADDRINUSE while the winner answers). The one child it spawns is detached, hidden and unref'd; spawn failures degrade to a log message, never an unwind.
- The flow is pure-helper split (`resolveTarget`, `targetPath`, `probeHealth`, `openBrowser`, …) so `src/lib/server/launch.test.ts` drives it with mocked fetch and spawn — no test starts a real server or browser.
