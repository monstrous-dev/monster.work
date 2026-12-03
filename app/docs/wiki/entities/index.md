# Entities

- [scripts/start.mjs](./start-mjs.md) - The always-up entry point: single-instance guard before bind (already-us → browser + exit 0, foreign → named pid + exit 1, free → serve on 127.0.0.1:5190)
- [scripts/install-autostart.mjs](./install-autostart-mjs.md) - Windows login auto-start: idempotent Startup-folder .vbs running start.mjs hidden with cwd = app root
- [scripts/launch.mjs](./launch-mjs.md) - monster:// handler target: probe /healthz, spawn start.mjs detached if down, poll, open browser
- [scripts/install-launcher.mjs](./install-launcher-mjs.md) - Registers monster:// for the current user via HKCU reg.exe writes, idempotent
