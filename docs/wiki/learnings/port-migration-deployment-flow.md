---
type: Learning
title: Port migration deployment flow for monster.work app
description: "The app migrated from port 5190 to 47190; Chief keeps 5190 (its /settings page) and the app server now runs on 47190. Deploy flow: write `app/.env` (gitignored)"
tags: [deploy, railway, ports]
timestamp: "2026-12-08T11:30:27.665Z"
---

# Port migration deployment flow for monster.work app

The app migrated from port 5190 to 47190; Chief keeps 5190 (its /settings page) and the app server now runs on 47190. Deploy flow: write `app/.env` (gitignored) with `PORT=47190`, rebuild with the SvelteKit `adapter-node`, start detached/hidden/unref'd the same way the launcher autostart does, then push — Railway auto-deploys both app and site services.
