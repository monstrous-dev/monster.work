---
type: Decision
title: "Launch-from-web via monster:// protocol handler"
description: The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app and always open the hosted UI — probe /healthz, start the server detached if down, pass the pairing token in the URL fragment so app.monster.work opens already paired.
tags: [launch, protocol-handler, frontend, installer, adr, adr-0022, pairing]
resource: app/scripts/launch.mjs
timestamp: "2026-12-10T11:12:41.705Z"
---

# Launch-from-web via monster:// protocol handler

A custom `monster://` URL protocol lets the Doorway website's **Launch the app** button start the local app from the browser. The browser prompts for permission once; the launcher opens the app, starting the server first if needed. **The browser always lands on the hosted UI** (`app.monster.work`) — there is no local UI to open (2026-12-08): `monster://launch/hosted` → `/`, a plain `monster://launch/<safe path>` keeps that path but on the hosted origin, and the pairing token rides along in the URL fragment when the local server can hand it over. A secondary ghost link, "Open in the browser", goes straight to `app.monster.work` without the launcher.

## Registration (app/scripts/install-launcher.mjs)

- `npm run install-launcher` writes `HKCU\Software\Classes\monster` for the current user (`node.exe launch.mjs "%1"`). HKCU only — no admin; idempotent (`/f` on every `reg add`), so re-running after a move or a Node upgrade just refreshes the command.
- Uninstall is `reg delete HKCU\Software\Classes\monster /f`. The registration is data-driven (`registration()` returns the writes), so `launch.test.ts` asserts the exact registry payload without touching the registry. Non-Windows prints "use npm start".

## The handler (app/scripts/launch.mjs)

- `monster://launch/hosted` → `/` on the hosted origin; `monster://launch/<safe path>` → that path on the hosted origin; anything else → `/`. No launch ever opens a local page (there is no local UI).
- `hostedRequested()` — true for `monster://launch/hosted` or any launch URL carrying `surface=hosted` — decides the path (`/` vs the requested one); every destination is `DEFAULT_APP_ORIGIN` (`https://app.monster.work`) with the pairing handoff layered on top.
- Probe `http://127.0.0.1:<PORT>/healthz` (2 s). 200 → open the browser, done. Else start `scripts/start.mjs` detached (output appended to `<home>/logs/server.log`) and poll /healthz for up to 30 s, then open. It loads `app/.env` itself (`DOTENV_CONFIG_PATH`), so PORT/HOST/APP_ORIGIN come from the same file the server reads.
- Every outcome is noted to `<home>/logs/launch.log` (already up / spawn failed / timeout + pid / up after N ms). A timeout diagnosis distinguishes "port taken but /healthz did not answer" (`portTakenInLog`) from a plain 30 s silence — both still open the browser and exit 1, never killing anything.
- House rules: the script never kills anything — a taken port means "already running" (two racing Launch clicks are harmless; the loser dies of EADDRINUSE while the winner answers). The one child it spawns is detached, hidden and unref'd; spawn failures degrade to a log message, never an unwind.
- The flow is pure-helper split (`resolveTarget`, `targetPath`, `hostedRequested`, `fetchHandoff`, `probeHealth`, `openBrowser`, …) so `src/lib/server/launch.test.ts` drives it with mocked fetch and spawn — no test starts a real server or browser.

## The pairing handoff (one-click pairing, gauntlet r5)

The destination is decided by `destination()`: `fetchHandoff()` makes one bare GET `/api/settings` to the local server — a loopback request with no `Origin` header passes the auth gate the same way curl does — and reads `appOrigin` + `token` from the answer. `hostedUrl()` then opens `<appOrigin>/#token=…`: the token travels **only in the URL fragment**, which a browser never sends to any server, and the hosted app's shell strips it from the address bar on boot and stores it (see the pairing-gate decision). No answer or no APP_ORIGIN → the hosted app opens anyway, unpaired, and its gate says how to pair. The handoff is tried in all three outcomes (already up / start-up timeout / started clean); the probe timeouts stay at 2 s and a failed handoff degrades to the plain hosted URL, never an error.
