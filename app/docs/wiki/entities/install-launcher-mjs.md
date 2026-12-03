---
type: Entity
title: "scripts/install-launcher.mjs"
description: "Registers the monster:// URL protocol for the current Windows user (HKCU\\Software\\Classes\\monster → node.exe launch.mjs %1) via three reg.exe writes — HKCU only, no admin, idempotent (/f on every reg add)."
tags: [monster.work, protocol-handler, registry, windows, monster://]
timestamp: "2026-12-03T20:20:51.696Z"
resource: scripts/install-launcher.mjs
---

# scripts/install-launcher.mjs

Registers the `monster://` URL protocol for THIS user on Windows, so a website (the Doorway's Launch button) can start the app. `npm run install-launcher`.

## Details

- **Registry shape** (`registration()`): under `HKCU\Software\Classes\monster` — default value `URL:monster Protocol`, the empty `URL Protocol` value (what makes it a scheme without a launcher UI), and `shell\open\command` = `"<node.exe>" "<launch.mjs>" "%1"`. HKCU only → no admin.
- **Idempotent**: every `reg add` carries `/f`, so re-running after moving the app or upgrading node just updates the values; `readCommand()` reads the open command back with `reg query` for the report.
- **Undo**: `reg delete HKCU\Software\Classes\monster /f` (printed by the report as `UNINSTALL_COMMAND`).
- `register()` stops at the first failing write; the report tells the user to fix and re-run. Each write is a `spawnSync('reg.exe', …)` with a 10 s timeout, injectable for tests.
- Non-Windows: nothing to register — the message says to use `npm start`.

## Related

- [[../entities/launch-mjs|launch.mjs]] — the command the registration points at.
- [[../entities/install-autostart-mjs|install-autostart.mjs]] — the logon-time counterpart.
