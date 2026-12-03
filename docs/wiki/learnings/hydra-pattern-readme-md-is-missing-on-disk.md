---
type: Learning
title: Hydra pattern README.md is missing on disk — recoverable from the Recycle Bin
description: "The authoritative pattern document `E:\.dev-patterns\pi-dev-in-process-agent-runtime\README.md` does NOT exist on disk (only `index.md` and the rendered `index."
tags: [dev-patterns, pi, documentation]
timestamp: "2026-12-03T15:01:56.617Z"
---

# Hydra pattern README.md is missing on disk — recoverable from the Recycle Bin

The authoritative pattern document `E:\.dev-patterns\pi-dev-in-process-agent-runtime\README.md` does NOT exist on disk (only `index.md` and the rendered `index.html` of that index survive; `INDEX.md` still links it). The full pattern (13 acceptance criteria, event mapping, environment table, 7 gotchas, handoff) was recovered from a recycled monster-docs source: `E:\$RECYCLE.BIN\S-1-5-21-3698676761-1973116220-3185173757-1000\$RVT9K39.monster\monster-docs\pi-dev-agent-runtime\doc.json` (25 KB, blocks[] of text) plus its `doc.html`. **Action for the user:** restore it to the pattern folder as `README.md`. Until then, reconstruct the pattern from that file plus the production source `E:\jantje.pippeloi.nl\apps\jantje-app\src\lib\server\{agent,models}.ts`.
