---
type: System Overview
title: Overview
description: What this project contains and its structure.
timestamp: "2026-12-17T16:23:52.262Z"
---

# Overview

This workspace is **monster.work** — a git monorepo that turns the chief
concept into a product: a local-first work manager whose intelligence runs on
an embedded pi runtime and whose execution runs on that same embedded runtime
(the zeroshot CLI engine was retired outright in 0.14.0 — it is no longer a
dependency). It splits into three top-level pieces:

- **`app/`** — the product. A SvelteKit app serving two ways: a **local server** on loopback
  (port **47190** — the always-up production server; `npm run dev` owns 47090 and Playwright e2e
  boots 47290, all strictPort so they can run side by side; API-only — pages 302 to
  app.monster.work, `MONSTER_LOCAL_UI=1` turns pages back on for dev/e2e, and dev never starts
  its own background processor (`MONSTER_NO_PROCESSOR=1` — the production server owns the queue); SQLite ledger under `~/.monster.work`, in-process pi runtime per
  ADR-0020; since 0.14.0 **every** work-type graph is walked on that embedded runtime by the spec-driven graph interpreter (`pirun.ts`/`pirun-graph.ts` — the zeroshot engine, `zeroshot.ts`, the bundled cluster profiles and the idle watchdog are deleted; shared runner seams live in `run-support.ts`; runs survive restarts since 0.15.0 — a gate-parked run stays parked, a mid-walk run resumes from its saved walk state via `forkFrom`, boot reconciliation is the single source of continuity)) and a **hosted static SPA** (adapter-static build served
  by nginx on Railway) that pairs back to a user's local server with the pairing token — a
  full-canvas pairing gate until the probe says paired (gauntlet r4); server-down offers the
  Start monster.work button (fires `monster://launch/hosted`, polled 30 s) and a three-step install
  wizard when the launcher is missing (Node check → the one-line installer, 0.9.7 — no git, no source
  checkout: repo-root `install.ps1`/`install.sh` download, install, pair, register the launcher and
  start; re-running updates), and unpaired asks for the token `npm run token` prints.
  The site's Launch button and every launcher outcome open the hosted UI — never a local page.
  The whole frame is a **global shell** drawn by `+layout.svelte` (2026-12-16, app-header round): the 56px icon rail,
  a centred 1440px content column under an **app header** (browser-style back/forward pair · a section context chip
  naming the route's rail destination · notifications, theme and settings at the far end — no breadcrumb; `breadcrumbsFor`
  was deleted) and a layout-owned right sidebar on **every** route (312px, collapsible to a 56px strip — pages register
  their sidebar cards through `<PageRail>`: runs filter, tools SFE maps, settings section nav, session run picker, error
  links, and a footer carrying the version from `CHANGELOG[0]`), while every page draws only its blocks inside the shared
  `main` (header and main share the layout-owned symmetric `--content-gutter`; pages carry no eyebrow labels).
  Key surfaces: the homepage is the **work board** — every ticket that is not closed, grouped by
  what it asks of you (Needs you / In flight / Filed, capped groups handing the tail to the Inbox;
  0.7.0) — intake → grill → work-item mailbox, per-item chat, a background processor
  (classify → queue → run, gated by the `maxConcurrentRuns` setting — default 1 because a run owns the working tree, 1–8 in Settings → Agent (the Runtime tab's new name, 0.13.1) since 0.9.3 with one cluster per working tree enforced at every spawn path), approval/delivery gates, run ledger + recap — `/runs` is one line per run, a chevron opens each run's drawer (failure evidence, full reason, lazily fetched worker-log tail, per-node receipts on pi runs — each node's verdict/exit code, session file and output tail, the receipt artifact served read-only from the item's run dir (a pi run's own receipt; a zeroshot-era run's zsresult keeps displaying via the tolerant reader), link to the raw session transcript at `/session/<publicId>`, which renders the run's messages as a chat window — a pi run's from its own session file, a zeroshot-era run's from the message ledger); the settlement contract classifies a verified-but-unsettleable run as pass-with-warning; a refresh or a closed tab never touches running jobs — pi runs are server-owned (the zeroshot-era reopen modal is retired, 0.14.1), explicit stops stay on the run ledger's stop route,
  search, presence, tabbed settings — now eight tabs including **Changelog** (every shipped version from `app/CHANGELOG.md`, parsed at build time) and the update story (hosted SPA: build-stamp toast "running old code — reload"; local server: opt-in check → apply flow in `updates.ts`) — with the system check
  (GET /api/capabilities) on Checks, the durable per-run pi log (`run-<id>.pilog.txt`, 0.14.2 — the `/logs` tail serves it, and `/session/<publicId>` renders the run's transcript during and after the run, 0.14.3), and a boot-time chunk preload in `start.mjs` that immunizes the prod server against build races (0.14.1; `app/AGENTS.md` forbids `npm run build` outside the deploy flow). **Work types** (`/work-types`, chief's archetype controls
  under their honest name) give each type a delivery default, auto-run, auto-confirm,
  a timeout rope in minutes (5–120; Feature 40, Chore 15) and a per-type pi model override (empty inherits the Settings → Agent default); the engine select and cluster-config override are retired (0.14.0); `/runs`
  is the cross-item run ledger. A done item opens on a **Delivered verdict card** (0.16.0 — the
  worker's own report, the walk's journey as per-node outcome chips, and the delivery note; 0.16.2
  — the report arrives wrapper-free (the park receipt carries it without the pause boilerplate,
  `workerReportFrom` strips stale wrappers from legacy receipts everywhere) plus a full-report link
  to the session transcript, and settled items go quiet: the SFE line and the BLOCKED BY card hide,
  the delivery select is read-only, and the note composer lives in the Updates card; the
  spec reads as a quiet summary header with the full spec behind a disclosure), and the approval
  gate is a decision surface (headline, per-node verdict chips, repair-loop count, delivery
  note). The conductor chat lives at `/chief` (moved off the homepage in
  0.7.0) and is the **workbench** with a Direct | Managed
  mode switch: managed is **the Chief** — the pi conductor's UI persona (chat role pill `chief`,
  lucide tent mark; 10 tools since 0.14.0 — `ledger_summary`, `list_items`, `list_projects`,
  `get_item`, `file_work`, `set_delivery`, `run_item`, `add_steering`, `serve_project`,
  `stop_project_server`; the four zeroshot-conductor run tools died with the engine), steering notes
  apply at the next run; direct arms a pi coding agent in the project
  folder (access knob: full/files/off) whose sessions live in **pi's native per-cwd session
  store**, deliberately shared with terminal pi clients (one-time boot migration from
  `~/.monster.work/direct-sessions`; the app labels each session app/handoff/terminal), and the
  workbench chat answers **pi's native slash commands** (`/new /resume /fork /rename /model
  /compact /thinking /help`; unknown `/word`s fall through with the project's `.pi` prompt
  templates expanding, and a one-writer heartbeat warns when a terminal wrote the file);
  a per-project dev-server chip starts/stops the project's
  dev command (servers run until explicitly stopped). The `/projects` registry gates intake
  (register-before-work) and its New-project **Browse…** opens the native Windows folder dialog
  via a compiled `FolderPicker.exe`; unregistering a project **flags the row, never deletes**
  (`unregisteredAt`, v11 — re-registering the folder re-arms the same id and the whole history
  returns), and the Unregister button speaks through the app's own confirm dialog. Execution is
  wholly the embedded pi runtime — no bundled configs, no CLI (the profiles/{bugfix,feature,chore}.json
  era ended in 0.14.0);
  `app/scripts/install-launcher.mjs` + `launch.mjs` register the `monster://` protocol so the
  website's Launch button can start the local app and open the hosted one paired,
  `install-autostart.mjs` makes it always-up at logon, and `token.mjs` (`npm run token`) prints
  the pairing token (ADR-0022).
- **`site/`** — the Doorway: a static marketing/landing page (nginx on
  Railway at the `monster.work` apex) with the **Launch the app** button that
  fires `monster://launch/hosted` (plus an "Open in the browser" ghost link
  to `app.monster.work`).
- **`docs/design/`** — written audit bars for the design gauntlet loops:
  `gestalt-ux-bar.md` scores each of the nine Gestalt laws 0/1/2 (18/18 to
  pass) plus five developer jobs-to-be-done (5/5 to pass).
- **`docs/feedback/`** — annotated UI-audit evidence (monsterlook house
  style): `originals/` plain screenshots, `specs/` pixel-measured mark
  specs, `audit-*.png` marked-up results, and `REPORT.md` — the 2026-12-06
  seven-screen gestalt/progressive-disclosure audit whose 16 fixes are in
  the app source (rail regrouped, inbox quiet state merged, runs verdict
  vocabulary, settings on the shared page grid).
- **`docs/wiki/`** — the OKF knowledge bundle: this overview, a glossary, the
  ADR/decision chain (ADR-0017…0022), active rules, learnings, and a per-file
  tree under `architecture/`. Every session's system prompt injects
  `overview.md`, `index.md`, and `memory.md`, so keeping those three current
  is the maintenance priority.

Deployment is Railway with two services (`site` at the apex, `app` at
`app.monster.work`) wired to GoDaddy DNS; the hosted app surface is a
pairing-token client of a local server, never the API itself (see
rules/railway-app-service-serves-static-spa-only).

The workspace is driven by the **pi** coding agent harness (`.pi/todos/` is
its per-project session state). `.wiki_ignore` excludes wiki internals and
conventional build/cache dirs from staleness detection.
