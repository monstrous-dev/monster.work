---
type: Learning
title: CapabilityReport/CapabilitiesInfo type-name drift
description: "Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `CapabilitiesInfo`, but eve"
tags: [type-drift, capabilities, svelte-check, gotcha]
timestamp: "2026-12-03T16:50:28.992Z"
---

# CapabilityReport/CapabilitiesInfo type-name drift

Found 2026-12-03 while syncing the wiki to the capabilities feature: `app/src/lib/types.ts` exports the system-check payload type as `CapabilitiesInfo`, but every consumer imports `CapabilityReport` from `$lib/types` — `src/lib/client/api.ts`, `src/lib/components/SystemCheck.svelte`, `src/lib/server/capabilities.ts` (8+ uses). Vitest passes because it never type-checks, but `npm run check` (svelte-check) fails on the missing export. Fix direction: 8 uses say `CapabilityReport`, 1 says `CapabilitiesInfo` — rename in types.ts (or add an alias) and re-run svelte-check. The doc-comment block in types.ts (lines ~118–142) documents the intended contract either way: timeboxed probes, 30 s server cache, never carries the pairing token.
