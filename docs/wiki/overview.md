---
type: System Overview
title: Overview
description: What this project contains and its structure.
timestamp: "2026-12-06T09:02:33.455Z"
---

# Overview

This workspace is **monster.work** — a git monorepo that turns the chief
concept into a product: a local-first work manager whose intelligence runs on
an embedded pi runtime and whose execution runs through the zeroshot CLI. It
splits into three top-level pieces:

- **`app/`** — the product. A SvelteKit app serving two ways: a **local
  server** on loopback (port 5190, SQLite ledger under `~/.monster.work`,
  in-process pi runtime per ADR-0020, zeroshot runs per ADR-0021) and a
  **hosted static SPA** (adapter-static build served by nginx on Railway) that
  pairs back to a user's local server with the pairing token — a full-canvas
  pairing gate until the probe says paired (gauntlet r4), and one-click
  pairing: the site's Launch button fires `monster://launch/hosted` and the
  local launcher hands the token over in the URL fragment (gauntlet r5). Key
  surfaces: intake → grill → work-item mailbox, per-item chat, a background
  processor (classify → queue → run, one run at a time), approval/delivery
  gates, run ledger + recap, search, presence, tabbed settings
  (Connection/Checks/Runtime/Storage) with the system check
  (GET /api/capabilities) on Checks. **Work types** (`/work-types`, chief's
  archetype controls under their honest name) give each zeroshot profile a
  delivery default, auto-run, auto-confirm, a timeout rope in minutes (5–120;
  Feature 40, Chore 15) and a cluster-config override; `/runs` is the
  cross-item run ledger. Execution ships one bundled zeroshot
  cluster config per work type
  (`app/src/lib/server/profiles/{bugfix,feature,chore}.json`) so classifier
  choices actually run; `app/scripts/install-launcher.mjs` + `launch.mjs`
  register the `monster://` protocol so the website's Launch button can start
  the local app and open the hosted one paired, and `install-autostart.mjs`
  makes it always-up at logon (ADR-0022).
- **`site/`** — the Doorway: a static marketing/landing page (nginx on
  Railway at the `monster.work` apex) with the **Launch the app** button that
  fires `monster://launch/hosted` (plus an "Open in the browser" ghost link
  to `app.monster.work`).
- **`docs/design/`** — written audit bars for the design gauntlet loops:
  `gestalt-ux-bar.md` scores each of the nine Gestalt laws 0/1/2 (18/18 to
  pass) plus five developer jobs-to-be-done (5/5 to pass).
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
