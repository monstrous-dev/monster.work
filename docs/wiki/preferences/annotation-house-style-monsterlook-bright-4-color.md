---
type: Preference
title: "Annotation house style: monsterlook + bright 4-color palette"
description: "For any annotated screenshots produced via the annotate plugin / AInotate (skill `annotate`, `/annotate` command):"
tags: [annotation-style, ainotate, monsterlook, design, annotate-plugin]
timestamp: "2026-12-06T09:58:30.737Z"
---

# Annotation house style: monsterlook + bright 4-color palette

For any annotated screenshots produced via the annotate plugin / AInotate (skill `annotate`, `/annotate` command):

- Use the bundled `monsterlook` look (spec `"look": "monsterlook"`; installed via `uv tool install "ainotate[all]" --force --with "E:\plugins.monster\annotate\bin\monsterlook"`).
- House style = the monster.work app's own language: hairline outlines (thin strokes, tight corner radii), small white label chips with a colored hairline border and colored uppercase monospace letterspaced text (the app's eyebrow style), small badges, slim straight leader arrows, light shadow. Reduced sizes everywhere — never the default bold Skitch look.
- Colors: bright and easy to see, one per mark, cycled across adjacent marks — blue `#2563EB`, green `#16A34A`, red `#DC2626`, purple `#7C3AED` (per-mark `"color"` key).
- Labels stay 1–3 words (the look uppercases them); the detailed "what it is" comments live in the delivery text.
- If the user says "keep all annotations on one image", do not split across images even beyond 6 marks — user instruction overrides the ≤6-marks default; accept the engine warning.

Set 2026-12-06 after the restyle round on the app.monster.work annotations.
