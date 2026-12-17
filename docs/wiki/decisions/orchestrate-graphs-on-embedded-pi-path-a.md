---
type: Decision
title: Orchestrate work-graphs on embedded pi instead of zeroshot (Path A)
description: Using zeroshot's approach while keeping pi sessions is impossible by design (`--no-session` + resume fail-close are hardcoded, not configurable). Chosen directi
tags: [architecture, pi, zeroshot]
resource: app/src/lib/server/pirun.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Orchestrate work-graphs on embedded pi instead of zeroshot (Path A)

> **Delivered (0.12.0 → 0.14.0).** Path A won and then went further than this page planned:
> the pilot became the spec-driven graph interpreter ([[graph-interpreter-is-spec-driven]]),
> every work type migrated, and the zeroshot engine was removed outright in 0.14.0
> ([[zeroshot-engine-removal-in-0-14-0]], [[run-work-type-graphs-on-embedded-pi]]). Path B
> (Atomic) was never needed.

Using zeroshot's approach while keeping pi sessions is impossible by design (`--no-session` + resume fail-close are hardcoded, not configurable). Chosen direction: run work-type graphs on the app's **in-process embedded pi runtime** (`createAgentSession`) — native persistence, resume, and steering for worker nodes, fresh-context validator nodes, bounded retries. Alternative Path B (pilot Atomic, a pi fork with this runner) noted as fallback. Step one remains the rope fix + live tail on the existing zeroshot path.
