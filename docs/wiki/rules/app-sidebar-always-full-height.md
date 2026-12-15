---
type: Rule
title: "App sidebar: always full height, never a different shape"
description: **The app sidebar never changes shape.** The left `.rail-shell` is always the 56px, full-viewport-height icon rail (sticky, logo top, nav icons, foot pinned to 
tags: [frontend, design, rail, sidebar, responsive]
timestamp: "2026-12-15T10:24:38.685Z"
---

# App sidebar: always full height, never a different shape

**The app sidebar never changes shape.** The left `.rail-shell` is always the 56px, full-viewport-height icon rail (sticky, logo top, nav icons, foot pinned to the bottom) — at every viewport width and every page.

- The old `@media (max-width: 860px)` morph that turned it into a horizontal top bar was removed in 0.7.1; a narrow window gets a narrower main canvas beside the same rail, never a top bar or a collapsed column.
- Its CONTENT may change (nav destinations, badges, foot controls), its DESIGN/SHAPE may not: 56px wide, full height, vertical, hairline right border.
- Applies to every future page and shell edit: never collapse the shell's 56px grid column, never set the rail to row/auto-height, never gate it behind a breakpoint.
