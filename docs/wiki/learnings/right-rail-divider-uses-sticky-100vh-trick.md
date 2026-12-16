---
type: Learning
title: Right rail divider uses sticky 100vh trick
description: The right sidebar column (`.rail-col`, drawn once by +layout.svelte) is full-height via `position: sticky; top: 0; height: 100vh` — a plain 100% height falls short at the bottom. Since the 2026-12-16 shell round the column is the second grid column of `.work-grid`; no negative margin, the 18px padding-top aligns the first rail card with main's first content row.
tags: [frontend, layout]
resource: app/src/app.css
timestamp: "2026-12-16T10:27:29.233Z"
---

# Right rail divider uses sticky 100vh trick

The right sidebar column (`.rail-col`) is made full-height by `position: sticky; top: 0; height: 100vh` — a plain 100% height falls short at the bottom. Since the 2026-12-16 shell round ([[global-shell-lives-in-layout-svelte-crumb-bar]]) the column is drawn once by `+layout.svelte` as the second grid column of `.work-grid`, so it always starts at the very top of the viewport.

The old negative-top-margin trick (pulling the divider over main's padding) is gone — instead the column's `padding-top: 18px` + 29px toggle bar + 38px below align the first rail card with main's first content row, and the hairline is the column's own `border-left` with `padding-left: var(--sp-7)` ruling the content-side gutter. Closed state: a 56px strip mirroring the left rail, hairline removed.
