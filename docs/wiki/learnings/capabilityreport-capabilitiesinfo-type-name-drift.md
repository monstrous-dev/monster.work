---
type: Learning
title: CapabilityReport/CapabilitiesInfo type-name drift
description: "Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `CapabilitiesInfo`, but eve"
tags: [type-drift, capabilities, svelte-check, gotcha]
resource: app/src/lib/types.ts
timestamp: "2026-12-10T11:12:41.705Z"
---

# CapabilityReport/CapabilitiesInfo type-name drift

Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exported the system-check payload type as `CapabilitiesInfo`, but every consumer imported `CapabilityReport` from `$lib/types` — `src/lib/client/api.ts`, `src/lib/components/SystemCheck.svelte`, `src/lib/server/capabilities.ts` (8+ uses). Vitest passes because it never type-checks, but `npm run check` (svelte-check) fails on the missing export.

**Resolved (verified 2026-12-03, Stage D):** types.ts now exports only `CapabilityReport` (line ~395 as of 2026-12-04 — the Midday pass added `RecentRun`, shifting it down; treat any line ref here as approximate) — the rename landed, `CapabilitiesInfo` is gone, and svelte-check passes. The durable lessons stand: vitest passing does not mean types line up (it never type-checks), and a type-name drift between a definitions file and its consumers is invisible until `npm run check` runs. The types.ts doc-comment block still documents the intended contract: timeboxed probes, 30 s server cache, never carries the pairing token.
