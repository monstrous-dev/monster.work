---
type: Rule
title: Field rhythm must come from gap containers, not per-element margins
description: Stacked `.ui-field` labels can sit flush against the input above and buttons can crowd siblings. Spacing between stacked fields must come from gap on the container (`.form-col`, `.stack`, `.ui-card-content`) rather than margins on individual elements, so rhythm is guaranteed and never doubles up.
tags: [css, frontend, layout]
timestamp: "2026-12-06T09:08:54.323Z"
---

# Field rhythm must come from gap containers, not per-element margins

Stacked `.ui-field` labels can sit flush against the input above and buttons can crowd siblings. The mechanism (app.css, 2026-12-05) is two-layer:

- A base sibling step: `.ui-field + .ui-field { margin-block-start: var(--sp-4) }` — two stacked fields always sit one 16px step apart, wherever they appear.
- A reset list: containers that set their own gap (`.form-grid`, `.grid-2-col`, `.form-col`, `.stack`, `.ui-card-content`, `.home-empty`, `.settings-panel`) zero the step, so rhythm never doubles up.

Rule: when a new container adds a gap of its own, add it to the reset list — never space fields with per-element margins.
