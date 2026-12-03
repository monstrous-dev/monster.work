---
type: Artifact
title: File tree
description: Complete project file listing with per-file descriptions.
timestamp: "2026-12-03T16:49:44.253Z"
---

# File tree — generated 2026-12-03T16:49:44.253Z
# Respects .wiki_ignore exclusions (docs/wiki/, node_modules/, build/, dist/, caches).
# [description] — shorthand summary of each file's function

.
├── README.md [project readme]
├── .env [local environment secrets (not committed)]
├── .pi/ [pi coding-agent harness's per-project state directory]
│   └── todos/ [pi session todo/state files (40+)]
├── .wiki_ignore [exclude list for wiki staleness detection (wiki itself, node_modules/, build/, caches)]
├── app/ [monster.work app — SvelteKit SPA + local Node server (ADR-0019/0020/0021/0022)]
│   ├── Dockerfile [multi-stage build for the hosted SPA (nginx serving the adapter-static build)]
│   ├── nginx.conf [hosted SPA server config (routes, caching, SPA fallback)]
│   ├── .dockerignore [.prettierignore, .prettierrc, .env.example, eslint.config.js — tooling/config]
│   ├── package.json [scripts: dev/build/preview/start + launch + install-launcher (monster://); vitest, svelte-check]
│   ├── svelte.config.js / vite.config.ts / tsconfig.json [SvelteKit + Vite + TS config (allowJs for .mjs scripts)]
│   ├── scripts/
│   │   ├── start.mjs [start the local API server]
│   │   ├── postbuild.mjs [build post-processing]
│   │   ├── launch.mjs [monster:// handler: probe /healthz, start server detached if down, open browser (ADR-0022)]
│   │   └── install-launcher.mjs [register HKCU\Software\Classes\monster so the website's Launch button works]
│   ├── src/
│   │   ├── app.css / app.d.ts / app.html [global styles, ambient types, shell]
│   │   ├── hooks.server.ts [+ .test.ts — origin/CSRF gate, pairing token, Host-header check (421 non-loopback)]
│   │   ├── lib/
│   │   │   ├── adapter.ts [local vs hosted build detection (dual-adapter)]
│   │   │   ├── types.ts [shared types: WorkItem, ChatMessage, PiStatus, CapabilityReport…]
│   │   │   ├── client/api.ts [typed fetch wrapper (pairing token, pair:false for background calls), format.ts]
│   │   │   ├── components/SystemCheck.svelte [system-check card (/settings) + strip (/inbox)]
│   │   │   └── server/ [API implementation, unit-tested alongside each module]
│   │   │       ├── db.ts [SQLite ledger (node:sqlite)]
│   │   │       ├── env.ts [env config: host/port/APP_ORIGIN/home/dbPath]
│   │   │       ├── gate.ts [start gate — what must be installed before work can run]
│   │   │       ├── validation.ts [shared describeZodIssues formatter for 400 bodies]
│   │   │       ├── intake.ts / workitems.ts [intake contract + work-item CRUD]
│   │   │       ├── grill.ts [pi-grilled spec questions for a rough request]
│   │   │       ├── chat.ts [work-item conversations over the in-process pi runtime (ADR-0020)]
│   │   │       ├── pi.ts [in-process pi embed: paths, status, sessions]
│   │   │       ├── zeroshot.ts [zeroshot CLI runner (named profiles, ADR-0021)]
│   │   │       ├── receipt.ts [+ __fixtures__/receipt-v7.json — run receipts]
│   │   │       ├── pairing.ts [pairing token get/regenerate/hasPairingToken]
│   │   │       ├── capabilities.ts [GET /api/capabilities probes: 2 s timebox, 30 s cache]
│   │   │       └── testing.ts [test helpers]
│   │   ├── routes/
│   │   │   ├── api/ [REST surface: board, capabilities, grill, intake, items(+chat/stop/run), settings(+token)]
│   │   │   ├── healthz/+server.ts [liveness for the launcher's probe]
│   │   │   ├── inbox/ [+ new/ — work-item list + strip + intake form]
│   │   │   ├── work/[publicId]/ [work-item detail + ChatPanel]
│   │   │   └── settings/ [pairing token, system check card]
│   │   └── static/favicon.svg
│   └── src (+ tests colocated per module)
├── site/ [Doorway marketing site — static index.html served by nginx (Railway site service)]
│   ├── index.html [the landing page with the Launch monster.work button (monster://)]
│   └── Dockerfile / nginx.conf [hosting for the apex deploy]
└── docs/wiki/ [OKF knowledge wiki (ignored from staleness detection)]
