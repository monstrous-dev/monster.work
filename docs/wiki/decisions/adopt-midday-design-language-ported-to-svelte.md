---
type: Decision
title: Adopt Midday design language, ported to Svelte (patterns only)
description: "Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e4e4e7`, tag backgrou"
tags: [design-system, frontend, licensing]
resource: app/src/app.css
timestamp: "2026-12-04T12:07:08.000Z"
---

# Adopt Midday design language, ported to Svelte (patterns only)

Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e4e4e7`, tag backgrounds `#F2F1EF`, secondary text `#606060`/`#666666`/`#878787`, radius `0.5rem` cards with square tags/outlines, `h-9` controls, tabular tables with vertical borders. Refreshed 2026-12-04: the palette now ships as HSL tokens in `app/src/app.css` under `ui-*` recipes (light: `--foreground 0 0% 7%`, `--border 0 0% 87%`; dark: `--background 0 0% 5%`, `--foreground 0 0% 98%`) — same neutral zinc hues, self-hosted Geist + Geist Mono, 4px `--sp-*` scale, radius family 4px/6px. The literal hex values above are the original Midday references, not the shipped tokens. Midday is AGPL-3.0 — only patterns and visual language are ported, never source, to keep monster.work clean.
