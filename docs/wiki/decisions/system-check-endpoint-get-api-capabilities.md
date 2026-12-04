---
type: Decision
title: System-check endpoint GET /api/capabilities
description: The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi CLI, ledger DB, APP_ORIGIN (the one expected false locally), pairing token, port — rendered as a System check card/strip in the SPA.
tags: [api, system-check, installer, adr]
resource: app/src/lib/server/capabilities.ts
timestamp: "2026-12-04T10:45:00.000Z"
---

# System-check endpoint GET /api/capabilities

The local server runs a handful of timeboxed probes and reports "is everything installed?" as one pass/fail table, so the surface itself tells the user what's missing instead of failing mysteriously later. Rendered as a **System check** card on /settings and a compact strip on /inbox (`src/lib/components/SystemCheck.svelte`).

## The checks (src/lib/server/capabilities.ts)

Every probe is injectable, so `capabilities.test.ts` drives the table without touching PATH, `~/.monster.work` or the pi runtime:

- **Node.js** — needs v22 or newer.
- **Platform** — informational row (`platform arch`), never fails.
- **git** — `git --version` on PATH.
- **zeroshot CLI** — required (work items cannot run without it).
- **pi credentials** — the in-process pi runtime's auth state; distinguishes missing auth.json from the empty template.
- **pi CLI** — optional; only needed to file work items, the embedded runtime does not.
- **Ledger** — SQLite readable + live work-item count (deleted items excluded); the detail line now reads `N work item(s) · readable` (it no longer names the db path).
- **Hosted app origin** (env key `APP_ORIGIN`; the row label was renamed from the raw key name in the Midday pass) — the one check expected to be red locally: unset means the hosted app cannot reach this server, but local use is unaffected; red on a hosted deploy is the signal to set it.
- **Pairing token** — presence only (`hasPairingToken()` reads, never generates — the check must not create state).
- **Port** — the host:port the server is on.

## Behavior

- Each probe is timeboxed (2 s) and version probes go through cmd.exe on Windows with the same spawn hygiene as zeroshot.ts (quoted command string, hidden window, only the recorded pid is ever killed).
- Independent probes run in parallel, so the worst case is one timeout, not one per probe; a failing probe is a red row, never a thrown error.
- The report is cached in memory for 30 s with in-flight dedupe (the inbox strip and settings card both poll); `?fresh=1` bypasses the cache (the card's Re-check button).
- The response never carries the pairing token itself — only whether one exists.
