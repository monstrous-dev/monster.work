---
type: Decision
title: monster.work moves to port 47190 and serves no local UI
description: monster.work's local server moves from 5190 to **47190**. That port is unassigned, sits below the Windows ephemeral range (49152 and up), and is not reserved on
tags: [architecture, ports, hosted-ui]
resource: app/src/lib/server/gate.ts
timestamp: "2026-12-08T23:57:14.173Z"
---

# monster.work moves to port 47190 and serves no local UI

monster.work's local server moves from 5190 to **47190**. That port is unassigned, sits below the Windows ephemeral range (49152 and up), and is not reserved on this machine.

The built local server now answers only `/api/*` and `/healthz`. Any other page URL redirects to `https://app.monster.work` with the same path, and non-page requests get a 404. `npm run dev` still serves pages, and e2e tests can turn them back on with `MONSTER_LOCAL_UI=1`.

The launcher (`monster://`, `npm start`) always opens the hosted app. A new `npm run token` command replaces the local settings page for pairing. Spec: `docs/specs/2026-12-08-hosted-only-ui-and-port-47190.md`.
