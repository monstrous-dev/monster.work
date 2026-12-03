---
type: Entity
title: "scripts/install-autostart.mjs"
description: "Installs Windows login auto-start for monster.work (ADR-0022): an idempotent .vbs in the user's Startup folder that runs `node <abs>/scripts/start.mjs` hidden with cwd = app root; uninstall-autostart.mjs deletes it."
tags: [monster.work, autostart, windows, startup-folder, vbs]
timestamp: "2026-12-03T20:20:51.696Z"
resource: scripts/install-autostart.mjs
---

# scripts/install-autostart.mjs

Makes monster.work always-up **on this machine** (ADR-0022): a `.vbs` in the user's Startup folder that runs the server hidden at every logon. `npm run install-autostart` writes it, `npm run uninstall-autostart` (scripts/uninstall-autostart.mjs) removes it.

## Details

- **File written**: `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\start-monster-work.vbs` (`startupDir()` needs `APPDATA`; null otherwise → `unsupported`).
- **What the .vbs does**: sets `WScript.Shell.CurrentDirectory` to the app root (server + dotenv read `.env` from cwd), then `sh.Run """node.exe"" ""start.mjs""", 0, False` — window style 0 = hidden, don't wait. Pure ASCII with CRLF (WSH reads .vbs as ANSI).
- **Idempotent** (`install()`): `created` / `unchanged` (identical text → no timestamp churn) / `updated` (stale launcher replaced — app moved or new node — and the old `sh.Run` line is printed) / `unsupported`.
- The logon copy is harmless when a server is already up: [[../entities/start-mjs|start.mjs]]'s single-instance guard opens the browser and exits.
- Precedent: the BrowserClaw and bonsai launchers in the same Startup folder — no admin, no Task Scheduler, one file to delete.
- Non-Windows: nothing is written; the message points at launchd / systemd user units.
- Exports (`SCRIPTS_DIR`, `APP_ROOT`, `vbsSource()`, `install()`, `uninstall()`, `report()`) are pinned by `src/lib/server/autostart.test.ts`; the flow runs only when invoked directly.

## Related

- [[../entities/start-mjs|start.mjs]] — what the .vbs runs.
- [[../entities/install-launcher-mjs|install-launcher.mjs]] — the complementary `monster://` registration.
