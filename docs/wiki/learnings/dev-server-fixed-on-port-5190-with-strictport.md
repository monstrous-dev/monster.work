---
type: Learning
title: Dev server fixed on port 5190 with strictPort
description: "`npm run dev` in `app/` runs Vite at `127.0.0.1:5190` with `strictPort: true` (vite.config.ts) — it will never drift to another port. Since the production serve"
tags: [devops, vite, ports]
resource: app/vite.config.ts
timestamp: "2026-12-04T10:23:11.776Z"
---

# Dev server fixed on port 5190 with strictPort

`npm run dev` in `app/` runs Vite at `127.0.0.1:5190` with `strictPort: true` (vite.config.ts) — it will never drift to another port. Since the production server autostarts at logon (ADR-0022) on the same port, dev often fails to start until you kill the live server by PID (`netstat -ano | findstr :5190`, then `taskkill /PID <pid> /T /F`) — never kill by name, since pi/orca also run on Node.
