---
type: Learning
title: Dev-vs-prod sizing diff was per-origin browser zoom — check fixed CSS sizes before blaming the build
description: Dev-vs-prod sizing diff was per-origin browser zoom — check fixed CSS sizes before blaming the build
tags: [debugging, frontend, zoom, screenshots, dev-prod]
timestamp: "2026-12-16T10:26:51.429Z"
---

# Dev-vs-prod sizing diff was per-origin browser zoom — check fixed CSS sizes before blaming the build

# Dev-vs-prod sizing diff was per-origin browser zoom — check fixed CSS sizes before blaming the build

**Symptom (2026-12-16):** two screenshots of the same board page — dev (`127.0.0.1:47090`) vs prod (`app.monster.work`) — looked like a global sizing mismatch (prod text, widths and spacing ~11% larger) at the same window size (1720×1380 px screenshots, identical browser chrome).

**Diagnosis from pixels alone (no vision needed):** measure a fixed CSS size that no layout/media query can change — the 56px `--rail-shell` column's right border.

- prod: border at device x=70 → 56 CSS px × 1.25 DPR (Windows 125% scaling) at 100% browser zoom.
- dev: border at device x=63 → 56 × 1.25 × **0.9** — the dev origin is at 90% browser zoom.
- Text/rule widths scale 1.111× (80/73, 117/105, 288/259). OCR "Board" height 16 vs 15 px = 1.12.
- Extra confirmation: dev CSS viewport = (1720−2)/1.125 = 1527 → canvas 1471 > main's `max-width: 1440` → 15.5 CSS px centering margin each side; dev "WORK" ink at 56 + 15.5 + 28 + 30 = 129.5 CSS × 1.125 = 145.7 ✓ (observed 147).

**Conclusion:** app code was identical — Chrome stores page zoom **per origin** (127.0.0.1:47090 vs app.monster.work are different origins, and zoom also changes the CSS viewport, which changes which max-width/media-query branch applies). No app code can set browser zoom. Fix: `Ctrl+0` on the dev tab (or Ctrl+plus/minus to match).

**Rule:** before diagnosing a dev↔prod sizing diff as a build problem, multiply out a fixed CSS px size against the screenshot's device pixels (DPR known from the browser chrome) to see if a zoom factor explains it; also remember zoom changes the CSS viewport (media queries + `max-width` centering) — that is why the two layouts looked structurally different, not just scaled.
