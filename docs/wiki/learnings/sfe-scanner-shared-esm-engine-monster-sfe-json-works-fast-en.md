---
type: Learning
title: "SFE scanner: shared ESM engine, .monster/sfe.json, works fast enough for intake"
description: The SFE composition scanner is plain ESM at `app/src/lib/sfe/scan.mjs` (types in `scan.d.mts`) so both the Node CLI (`app/scripts/sfe.mjs`, `npm run sfe`) and t
tags: [sfe, scanner, cli, tools]
timestamp: "2026-12-15T12:42:52.839Z"
---

# SFE scanner: shared ESM engine, .monster/sfe.json, works fast enough for intake

The SFE composition scanner is plain ESM at `app/src/lib/sfe/scan.mjs` (types in `scan.d.mts`) so both the Node CLI (`app/scripts/sfe.mjs`, `npm run sfe`) and the SvelteKit server (`src/lib/server/sfe.ts`) run one deterministic engine, no LLM and no extra deps. On monster.work itself it scans ~744 files in ~250 ms (13 surfaces, ~42 features, ~57 entities). It writes `.monster/sfe.json` in the scanned folder atomically (temp + rename); reads are defensive (`readSfeMap` returns null on bad/old versions).

Layout facts worth knowing:
- Surfaces: SvelteKit `src/routes/**/+page.*` (route groups dropped, `[id]` → `:id`), Next pages/app, Vue/Astro pages, top-level HTML, CLI `bin`/`.command()` definitions; fallback app-shell node.
- Entities: `CREATE TABLE`/Prisma models anywhere, plus exported types/zod schemas in `types`/`model`/`schema`-like files referenced in ≥ 2 non-test files; table names win by dedupe. Names are title-cased (`work_items` → `Work Item`).
- Features: route areas (top-level route segment) + `<server|services|core|features>/<module>` files; module features get a +1 specificity boost in assignment so a named capability like "Intake" beats broad "Inbox".
- Assignment (`assignSfeFromMap`) is deterministic keyword scoring over name/summary/paths with link boosts, and ALWAYS returns the best nodes (or first of each kind) when the map has nodes. `manualSfeAssignment` resolves free text against the map or slugs it.
- `ensureSfeMap` reuses a map younger than 5 min (`SFE_FRESH_MS`); force rescans when needed. Tool state lives in settings key `tool.sfe.enabled` (default off).

Gotcha: tests importing the scanner must use `$lib/sfe/scan.mjs`; Vite resolves it, and the CLI runs directly with Node.
