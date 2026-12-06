---
type: Learning
title: AInotate spec mechanics on Windows (annotate plugin e2e)
description: "Discovered while building + e2e-testing the `annotate` plugin (E:\plugins.monster\annotate) against app.monster.work on Windows 11, 2026-12-06:"
tags: [ainotate, annotate-plugin, windows, screenshots, e2e-test]
timestamp: "2026-12-06T09:46:42.458Z"
---

# AInotate spec mechanics on Windows (annotate plugin e2e)

Discovered while building + e2e-testing the `annotate` plugin (E:\plugins.monster\annotate) against app.monster.work on Windows 11, 2026-12-06:

- Install: `uv tool install "ainotate[all]"`; `ainotate doctor` prints the exact Chromium fix (`.../Scripts/python.exe -m playwright install chromium`). Web capture (Playwright), annotate-on-image, and MCP all work on Windows despite upstream "experimental" label.
- Existing images use `ainotate annotate` (spec: `input` + `scale` + `rect` marks); live pages use `ainotate shoot` (spec: `url` + `target` marks). The strict validator rejects the wrong combination with per-problem messages — treat them as guidance, not failure.
- Ambiguity errors (exit 5) list every candidate with rect + DOM path — the fastest way to discover selectors (e.g. `p.gate-state`, `span.kicker`). `nth` is 0-based, document order.
- `label_at` is TOP-LEFT anchored, and the point itself must lie inside the crop. In `shoot` specs it is CSS px (multiplied by preset scale internally); in `annotate` specs it is raw image px.
- Label chips are ~34px tall / 110-150px wide at these scales. Stacked UI needs ~120-160px of free gutter beside targets for chips; otherwise engine puts labels top/bottom and leader arrows cross panel text (which warnings do NOT always catch — read the image, not just stderr).
- `arrow: false` trades crossing leaders for chips pressed onto targets. Cleanest pattern: wide crop gutters + default arrows for vertical stacks, or `arrow: false` + `label_at` pins into gutters for tight cards.
- Step badge needs ≥ ~22px clearance from the frame edge or it clips (warning "badge overlaps the target"). When a section hugs the image bottom edge, switch that mark to type `arrow` (label + leader, no badge/outline).
- `ainotate capture URL --target name='{"selector":...}' ...` is the measuring pass: prints rects + scale for building crop/rect specs without guessing coordinates.

Test evidence: E:\monster.work\.monster\annotate\ (specs + 4 final PNGs), plugin at E:\plugins.monster\annotate (foundry VALID/PASSED).
