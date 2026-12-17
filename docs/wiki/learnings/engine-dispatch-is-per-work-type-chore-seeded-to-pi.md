---
type: Learning
title: Engine dispatch is per work type, chore seeded to pi
description: "Engine selection is a per-work-type field: `engine: 'zeroshot' | 'pi'`. New chore work types are seeded to `pi`; all other types remain on zeroshot. Terminal/Ch"
tags: [engine, work-types]
timestamp: "2026-12-17T09:23:10.165Z"
---

# Engine dispatch is per work type, chore seeded to pi

Engine selection is a per-work-type field: `engine: 'zeroshot' | 'pi'`. New chore work types are seeded to `pi`; all other types remain on zeroshot. Terminal/Chat resolution reads from the pi session file. Phase 2 plans a UI engine selector on the work-type detail page plus a live run tail (last ~30 lines) fed by the SSE stream both engines already produce.
