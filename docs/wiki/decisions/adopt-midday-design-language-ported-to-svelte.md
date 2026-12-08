---
type: Decision
title: Adopt Midday design language, ported to Svelte (patterns only)
description: "Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e4e4e7`, tag backgrou"
tags: [design-system, frontend, licensing]
resource: app/src/app.css
timestamp: "2026-12-08T10:38:34.942Z"
---

# Adopt Midday design language, ported to Svelte (patterns only)

Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e4e4e7`, tag backgrounds `#F2F1EF`, secondary text `#606060`/`#666666`/`#878787`, radius `0.5rem` cards with square tags/outlines, `h-9` controls, tabular tables with vertical borders. Refreshed 2026-12-04: the palette now ships as HSL tokens in `app/src/app.css` under `ui-*` recipes (light: `--foreground 0 0% 7%`, `--border 0 0% 87%`; dark: `--background 0 0% 5%`, `--foreground 0 0% 98%`) — same neutral zinc hues, self-hosted Geist + Geist Mono, 4px `--sp-*` scale, radius family 2px/3px (tokens ship at `--radius-sm: 2px` / `--radius: 3px` — smaller than Midday's own 4px/6px reference; the app.css comment still says 4px/6px, the values are the truth). The literal hex values above are the original Midday references, not the shipped tokens. Midday is AGPL-3.0 — only patterns and visual language are ported, never source, to keep monster.work clean. Re-verified against the 2026-12-06 grouping-audit changes to `app/css`: the audit added layout rules, not token changes (conductor empty state centers with `margin-block: auto`, intake grid content-sized, register form capped at 640px, settings rejoined to the shared page grid) — the layout side lives in rules/app-layout-rules-shared-page-grid-content-sized; the token claims above still match the file (`--radius-sm: 2px` / `--radius: 3px`, comment still says 4px/6px).
