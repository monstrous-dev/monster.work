---
type: Decision
title: In-process pi embed (Jantje pattern) for backend intelligence
description: "ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\pi-dev-in-process-ag"
tags: [pi, architecture, jantje, adr-0020]
resource: app/src/lib/server/pi.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# In-process pi embed (Jantje pattern) for backend intelligence

ADR-0020. Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.dev-patterns\pi-dev-in-process-agent-runtime. It must seamlessly connect to the online web surface.

**Isolation narrowed (2026-12-10, 0.6.2):** the original embed kept everything app-owned under
`~/.monster.work/pi-agent`. The shared-store decision ([[share-pi-s-native-session-store-between-monster]])
deliberately shares **session storage** with pi's native per-cwd store so terminal clients and
the app see the same `/resume` listing — auth, models and settings stay app-owned. Managed item
sessions stay app-owned; a done item gets a forked hand-off into the project store instead.

**Since 0.13.1** pi.ts also owns model selection for every embedded session: `modelFromRef`
resolves a stored `provider/id` reference against the runtime (a stale or unauthenticated pick
warns one line and falls back to pi's own choice — never fails the session), and
`piModelCatalog` builds the pickers' shortlist from credential-backed providers only
(`Settings → Agent` default model + the per-work-type Model select, [[model-selection-precedence-chain]]).
