---
type: Rule
title: Align every surface to the shared content line (x=114)
description: "`<main>` is the single page container and carries the shared left inset: `padding-left: 58px` (= sp-7 + 30), putting all content on one vertical line at x=114 r"
tags: [frontend, layout, css]
timestamp: "2026-12-16T10:28:20.813Z"
---

# Align every surface to the shared content line (x=114)

`<main>` is the single page container and carries the shared left inset: `padding-left: 58px` (= sp-7 + 30), putting all content on one vertical line at x=114 regardless of surface. Pages render content blocks only — no `.page` wrapper, no per-page padding or grid shell.

Applies whenever adding or refactoring a page region: check the region's leading edge against 114 rather than eyeballing it. The Chief transcript was flattened to that line (kicker, greeting card, empty state, message text, composer, footer all at 114; its 14px turn-bar hangs at 100 so it isn't clipped), verified by OCR at 114/115 in both managed and direct mode.
