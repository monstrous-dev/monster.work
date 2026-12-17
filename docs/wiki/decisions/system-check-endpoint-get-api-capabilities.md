---
type: Decision
title: System-check endpoint GET /api/capabilities
description: The local server answers GET /api/capabilities with nine timeboxed pass/fail probes — node, platform, git, pi credentials, pi CLI, ledger DB, APP_ORIGIN (the one expected false locally), pairing token, port — rendered verdict-first on /settings → Checks and as one muted line in the inbox header. The zeroshot CLI probe was removed with the engine (0.14.0).
tags: [api, system-check, installer, adr]
resource: app/src/lib/server/capabilities.ts
timestamp: "2026-12-04T15:17:53.535Z"
---

# System-check endpoint GET /api/capabilities

The local server runs a handful of timeboxed probes and reports "is everything installed?" as one pass/fail table, so the surface itself tells the user what's missing instead of failing mysteriously later. `src/lib/components/SystemCheck.svelte` renders it in two looks (gauntlet r4 D1, r5 2a): the **page** variant on /settings → Checks puts the verdict first — 18px "All N checks pass" (N = nine since 0.14.0 removed the zeroshot probe), or "2 of 9 checks fail" in the failure colour, with "Checked just now · Re-check" beside it — then the probes as a plain table (probe · result · detail, 50px rows) where a failing row is the figure: foreground weight, its fix text in red. The **line** variant is the one muted sentence inside the inbox's table header ("9 checks pass, just now" / the failures named). While reading: one muted line, no skeleton boxes; a failed read: one line with the way out and Retry — never a red card.

## The checks (src/lib/server/capabilities.ts)

Every probe is injectable, so `capabilities.test.ts` drives the table without touching PATH, `~/.monster.work` or the pi runtime:

- **Node.js** — needs v22 or newer.
- **Platform** — informational row (`platform arch`), never fails.
- **git** — `git --version` on PATH.
- **zeroshot CLI** — required while the zeroshot engine lived; **removed in 0.14.0** with the engine (nothing needs the CLI anymore).
- **pi credentials** — the in-process pi runtime's auth state; distinguishes missing auth.json from the empty template.
- **pi CLI** — optional; only needed to file work items, the embedded runtime does not.
- **Ledger** — SQLite readable + live work-item count (deleted items excluded); the detail line now reads `N work item(s) · readable` (it no longer names the db path).
- **Hosted app origin** (env key `APP_ORIGIN`; the row label was renamed from the raw key name in the Midday pass) — the one check expected to be red locally: unset means the hosted app cannot reach this server, but local use is unaffected; red on a hosted deploy is the signal to set it.
- **Pairing token** — presence only (`hasPairingToken()` reads, never generates — the check must not create state).
- **Port** — the host:port the server is on.

## Behavior

- Each probe is timeboxed (2 s) and version probes go through cmd.exe on Windows with the repo's spawn hygiene (quoted command string, hidden window, resolve the deadline before any synchronous kill — [[a-deadline-must-resolve-before-synchronous-kill]], [[spawn-node-shell-false-never-cmd-exe]]).
- Independent probes run in parallel, so the worst case is one timeout, not one per probe; a failing probe is a red row, never a thrown error.
- The report is cached in memory for 30 s with in-flight dedupe (the inbox line and the Checks tab both poll); `?fresh=1` bypasses the cache (the Re-check button).
- The response never carries the pairing token itself — only whether one exists.
