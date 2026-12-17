---
type: Learning
title: Engine dispatch is per work type, chore seeded to pi
description: "Engine selection is a per-work-type field: `engine: 'zeroshot' | 'pi'`. Since the graph migration (0.13.0) feature, bug-fix and chore all seed to `pi`; `default` and unmigrated types stay on zeroshot."
tags: [engine, work-types]
timestamp: "2026-12-17T11:46:48.864Z"
---

# Engine dispatch is per work type, chore seeded to pi

Engine selection is a per-work-type field: `engine: 'zeroshot' | 'pi'`, seeded in `DEFAULTS` in `work-types.ts`. Chore seeded to `pi` first (0.12.0); the graph migration (0.13.0) moved feature and bug-fix onto `pi` as well, so every seeded type except `default` now runs on the embedded pi runtime through the graph interpreter — `default` stays `zeroshot` until its graph earns trust. An explicit engine in a saved settings row always wins (migration-safe by construction: a row predating `engine` merges from DEFAULTS).

The planned phase-2 UI shipped in 0.12.0: the Engine select on the work-type detail page and the Execute card's live run tail, fed by the SSE stream both engines emit through the shared seam (`setRunEventSink` / `currentRunEventSink` in zeroshot.ts).
