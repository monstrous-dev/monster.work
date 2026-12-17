---
type: Artifact
title: File tree
description: Complete project file listing with per-file descriptions.
timestamp: "2026-12-17T11:46:48.864Z"
---

# File tree — generated 2026-12-04 (Midday pass), refreshed 2026-12-08 (hosted-only UI + port 47190), 2026-12-15 (session-terminal + SFE jobs/notifications), 2026-12-16 (chat attachments + layout shell), 2026-12-17 (graph interpreter, engine + model settings, terminal spawn removed)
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
│   ├── .gitignore [.env — the local runtime env file never enters git]
│   ├── .env.example [copy to .env — APP_ORIGIN / HOST / PORT / MONSTER_WORK_HOME / MONSTER_NO_PROCESSOR, all optional]
│   ├── package.json [scripts: dev/build/preview/start + token (print the pairing token) + launch + install-launcher (monster://) + install/uninstall-autostart; vitest, svelte-check, test:e2e]
│   ├── svelte.config.js / vite.config.ts / tsconfig.json [SvelteKit + Vite + TS config (allowJs for .mjs scripts)]
│   ├── scripts/
│   │   ├── start.mjs [start the local API server (binds 127.0.0.1:47190); safe re-entry — the always-up entry point; NO local UI]
│   │   ├── postbuild.mjs [build post-processing]
│   │   ├── launch.mjs [monster:// handler: probe /healthz, start server detached if down, ALWAYS open the hosted app with the token in the fragment (ADR-0022)]
│   │   ├── token.mjs [npm run token — print the pairing token for pasting into the hosted gate]
│   │   ├── install-launcher.mjs [register HKCU\Software\Classes\monster so the website's Launch button works]
│   │   ├── install-autostart.mjs [Startup-folder .vbs running start.mjs hidden at every logon (always-up, ADR-0022)]
│   │   └── uninstall-autostart.mjs [remove the autostart .vbs]
│   ├── src/
│   │   ├── app.css / app.d.ts / app.html / vitest.setup.ts [global styles, ambient types, shell, test setup]
│   │   ├── hooks.server.ts [+ .test.ts — origin/CSRF gate (pages 302 to app.monster.work), Host check (421); boot: processor + recap writer + run-event sink + shutdown]
│   │   ├── lib/
│   │   │   ├── adapter.ts [local vs hosted build detection (dual-adapter)]
│   │   │   ├── tabs.ts [isomorphic Inbox tab membership — server counts and client tabs share this truth (ADR-0010)]
│   │   │   ├── types.ts [shared types: WorkItem, ChatMessage, PiStatus, CapabilityReport…]
│   │   │   ├── client/ [api.ts typed fetch wrapper (pairing token, probeConnection); format.ts; board.ts; markdown.ts safe markdown-lite renderer; URL state (inbox-url.ts, settings-url.ts); railcol.svelte.ts (sidebar collapse flag) + rail-slot.svelte.ts (the sidebar's content slot); composer-attachments.svelte.ts + direct-sessions.svelte.ts (reactive module state for the composer attachments + direct-session control); changelog.ts (the one version source, read by the shell footer); next-action.ts; pair.ts; picker.ts; processor-line.ts]
│   │   │   ├── components/ [SystemCheck (card + strip), ClassificationPanel, ApprovalGate, Dependencies, RunLedger, RecapCard, PairingGate + InstallWizard (hosted start/pair), ModeSwitch (direct|managed), RunOutcomeCard, work-type-chat-dock, Rail (sidebar modules) + PageRail (registers a page's sidebar snippet into the layout-owned rail column), DirectWorkbench + DirectSessionsPanel (direct mode), AttachmentChips + FilePalette (composer attachments), SessionDrawer, SidebarNotifications, SfeMapDialog, ThemeToggle, ui/ (Button, Icon, Mark, Tabs, Spinner, tones)]
│   │   │   └── server/ [API implementation, unit-tested alongside each module]
│   │   │       ├── db.ts [SQLite ledger (node:sqlite)]
│   │   │       ├── env.ts [env config: host/port/APP_ORIGIN/home/dbPath]
│   │   │       ├── gate.ts [the request seam (W3/ADR-0017): 421 Host, 403 Origin, 401 token, CORS/preflight, no-ui 302 to app.monster.work]
│   │   │       ├── validation.ts / http.ts [shared describeZodIssues for 400 bodies; the one 404/409/400 response shape]
│   │   │       ├── intake.ts / workitems.ts [intake contract + work-item CRUD, runs, verdicts, gates]
│   │   │       ├── grill.ts [pi-grilled spec questions for a rough request]
│   │   │       ├── chat.ts / home.ts / home-tools.ts [work-item chats + the home conductor session + its 14 ledger/steering/serving tools]
│   │   │       ├── pi.ts [in-process pi embed: paths, status, sessions, model selection (modelFromRef + piModelCatalog credential-backed shortlist); + direct sessions (tools allowlist, DIRECT_TOOLS)]
│   │   │       ├── direct.ts / steering.ts / devserver.ts / access.ts [the workbench: named direct sessions + project_events ledger; steering notes applied at next run; per-project dev servers (pid in DB, port range 47000–47099); direct-mode access knob (full/files/off)]
│   │   │       ├── work-types.ts / work-type-graphs.ts / graphspec.ts / pele-svg.ts / seed.ts [work types: settings per type (delivery default, auto-run, auto-confirm, timeout, engine, model override), versioned process graphs, GraphSpec model, pele SVG render, chief's seed graphs]
│   │   │       ├── classify.ts / proposals.ts [pi one-shot classification; remembered proposals confirmed by person or processor]
│   │   │       ├── processor.ts [background processor: 5 s tick, one action — classify → queue → run (ADR-0010)]
│   │   │       ├── zeroshot.ts [zeroshot CLI runner — the legacy engine (ADR-0019/0021); bundled archetype profiles, buildZeroshotArgs; owns the run-event sink + recap writer seams the pi engine shares]
│   │   │       ├── profiles/ [bugfix/feature/chore.json + README — standalone cluster configs copied from zeroshot 7.0.1, task_type defaulted]
│   │       ├── pirun.ts / pirun-graph.ts [+ tests — the embedded pi execution engine: spec-driven graph interpreter (entry / pass-reject routing / parallel reviewers / join / capped repair loops / script nodes / approval gate pause / delivery), per-node receipts, brevity contract in the system prompt (0.13.0)]
│   │       ├── model-settings.ts [+ test — the Agent-tab default model + per-work-type model refs, resolved against pi's catalog]
│   │       ├── graph-gates.ts [+ test — the approval-gate seam a paused graph walk parks on; approve/reject resume or settle it]
│   │       ├── run-chat.ts [+ test — the /session chat: forks a pi run's receipt-named session or seeds a fresh app-owned session from a zeroshot-era ledger transcript]
│   │       ├── attachments.ts [chat composer attachments: pasted files/images + @-panel picks inlined as pi <file> blocks]
│   │   │       ├── receipt.ts [+ __fixtures__/receipt-v7.json — run receipts]
│   │   │       ├── delivery.ts [the delivery gate: deliver / approve / reject a run beyond leave-local]
│   │   │       ├── recap.ts [hamster recap for settled runs over the pi runtime (ADR-0014)]
│   │   │       ├── events.ts [SSE update feed + per-item streams (milestones only, ADR-0010/0012)]
│   │   │       ├── inbox.ts [board read + tab listing for the mailbox]
│   │   │       ├── presence.ts [x-monster-ui heartbeat → is a browser tab open?]
│   │   │       ├── search.ts [search across work items]
│   │   │       ├── pairing.ts [pairing token get/regenerate/hasPairingToken]
│   │   │       ├── session.ts / session-store.ts / session-terminal.ts [+ .test.ts — the /session raw transcript page's reader; the shared pi session store reader; resolves a run's pi session for Chat (pi receipt → session file; zeroshot ledger → session id → pi store) — the OS-terminal spawn was removed in 0.13.1]
│       ├── sfe.ts / sfe-jobs.ts / grill-sfe.ts [the composition engine server side (.monster/sfe.json read/freshness/scan); the background scan job queue + sidebar notifications; SFE-aware grilling]
│       ├── capabilities.ts [GET /api/capabilities probes: 2 s timebox, 30 s cache]
│   │   │       └── testing.ts [test helpers]
│   │   └── routes/
│   │       ├── api/ [REST surface: board, capabilities, direct/sessions(+chat/stop), devserver, grill, harness(+processor), home/chat(+stop), inbox(+processor), intake, items (+approve/blocked-by/chat(+stop)/classify/delivery/drop/note/propose/reject/run), presence, projects (+docs), runs (+resume, [id] stop/logs/receipt/chat), search, settings(+access/+model/+token), work-types]
│   │       ├── healthz/+server.ts [liveness for the launcher's probe]
│   │       ├── inbox/ [+ new/ — work-item mailbox + strip + intake form]
│   │       ├── work/[publicId]/ [work-item detail + ChatPanel]
│   │       ├── work-types/ [+ [slug]/ — work-type catalogue + detail controls, versioned graphs, process chat]
│   │       ├── runs/ / sessions/ / projects/ [cross-item run ledger; conductor session drawer/page; register + insights]
│   │       └── settings/ [Connection/Checks/Agent/Storage tabs — Agent is the renamed Runtime tab (default model, engine rows, direct-mode access, concurrency); token page removed — npm run token]
│   ├── e2e/ [Playwright suite on the isolated 47290 server + pages/ page objects + screenshots/ visual evidence]
│   └── (tests colocated per module)
├── site/ [Doorway marketing site — static index.html served by nginx (Railway site service)]
│   ├── index.html [the landing page with the Launch monster.work button (monster://)]
│   └── Dockerfile / nginx.conf [hosting for the apex deploy]
├── docs/design/ [written audit bars for gauntlet loops — gestalt-ux-bar.md: nine Gestalt laws (0/1/2 each, 18/18 bar) + five dev jobs-to-be-done (5/5 bar)]
└── docs/wiki/ [OKF knowledge wiki (ignored from staleness detection)]
