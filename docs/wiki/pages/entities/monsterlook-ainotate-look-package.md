---
type: Entity
title: monsterlook AInotate look package
description: "A custom AInotate look plugin living at `E:\plugins.monster\annotate\bin\monsterlook\` that replaces the bold default annotation style with the app's own visual"
tags: [ainotate, annotation, styling]
timestamp: "2026-12-06T09:58:54.266Z"
---

# monsterlook AInotate look package

A custom AInotate look plugin living at `E:\plugins.monster\annotate\bin\monsterlook\` that replaces the bold default annotation style with the app's own visual language: hairline outlines (half thickness, tight radii), small white label chips with colored hairline borders and uppercase letterspaced mono text, small badges, slim straight leaders, and a light shadow (0.16 vs 0.30 default).

Installed via `uv tool install "ainotate[all]" --force --with "...\bin\monsterlook"`; activated by setting `"look": "monsterlook"` in a spec. Bundled bright palette cycles per mark: blue `#2563EB`, green `#16A34A`, red `#DC2626`, purple `#7C3AED`.
