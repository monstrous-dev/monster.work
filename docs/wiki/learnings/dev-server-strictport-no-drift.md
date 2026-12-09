---
type: Learning
title: "Port map: dev 47090, prod 47190, e2e 47290 — strictPort, no dev processor"
description: "`npm run dev` in `app/` runs Vite at 127.0.0.1:47090 with strictPort (prod keeps 47190, e2e runs 47290) so dev and the always-up production server run side by side. Dev also sets MONSTER_NO_PROCESSOR=1 — dev never starts its own background processor; the production server owns the queue."
tags: [devops, vite, ports]
resource: app/vite.config.ts
timestamp: "2026-12-08T23:57:14.173Z"
---

# Port map: dev 47090, prod 47190, e2e 47290 — strictPort, no dev processor

The three servers have **disjoint fixed ports** (vite.config.ts, all
`strictPort: true` so nothing silently drifts — a drifted port would 421 every
request because the Host check in hooks.server.ts is pinned to `PORT`):

- **dev** — `npm run dev` → `127.0.0.1:47090` (`process.env.PORT ??= '47090'`
  is pinned in vite.config.ts before the sveltekit plugin resolves env, since
  SvelteKit's dev server does not propagate vite's `server.port` into
  `process.env.PORT`)
- **prod** — the always-up production server (`scripts/start.mjs`,
  autostarts at logon) → `47190`
- **e2e** — Playwright boots `build/index.js` → `47290`

Because the ports no longer collide, `npm run dev` and the production server
run side by side — the old note about having to kill the live server before
deving is obsolete. Do **not** collapse the ports back together.

Two dev-only clauses ride along in vite.config.ts:

- `MONSTER_NO_PROCESSOR ??= '1'` — dev never starts its own background
  processor; the always-up production server owns the queue. Two processors
  polling one ledger would double-classify and race runs. Dev is for looking
  at the UI while work keeps flowing through 47190.
- `preview` stays on 47190 (it emulates the production surface).
