---
type: Decision
title: "Global shell lives in +layout.svelte: crumb bar + sidebar column slot (PageRail)"
description: **Decision (accepted, 2026-12-16).** `+layout.svelte` owns the entire app frame; pages only draw their content blocks inside the layout's `<main>`.
tags: [layout, shell, sidebar, breadcrumb, svelte, sveltekit, adr]
status: accepted
timestamp: "2026-12-16T10:27:16.288Z"
---

# Global shell lives in +layout.svelte: crumb bar + sidebar column slot (PageRail)

**Decision (accepted, 2026-12-16).** `+layout.svelte` owns the entire app frame; pages only draw their content blocks inside the layout's `<main>`.

## The shell (in `+layout.svelte`)

```
.shell (56px rail left | .canvas column)
  .rail-shell   (icon nav — unchanged)
  .canvas        (flex column, min-height 100vh)
    .work-grid   (max-width 1440, centred; 1 column; .has-rail → minmax(0,1fr) 312px + padding-right sp-7; .is-railcol-closed → minmax(0,1fr) 56px + padding-right 0)
      .content-pane (flex column: .crumb-bar + <main>)
        header.crumb-bar   — breadcrumb trail from breadcrumbsFor(path, page.data)
        main               — THE shared page container: flex column, gap 24, padding 20/28 (+30 left inset desktop → shared content line 58 from canvas → x=114 at 1376)
      aside.rail-col       (only on /, /chief, /inbox) — sidebar column, toggle, reopen handle; content rendered from the railSlot snippet
```

- **Sidebar content slot:** `src/lib/client/rail-slot.svelte.ts` holds `{ label, content: Snippet|null }`; a page mounts `<PageRail label="…">…</PageRail>` (renders no DOM, registers the children snippet in an `$effect` and clears it on unmount guarded by identity). `+layout.svelte` renders the slot inside the layout-owned `<aside class="rail-col">` — so the aside, hairline, collapse toggle and handle are drawn once; pages supply only the `<Rail …/>` (plus the chief's `before` → DirectSessionsPanel).
- **Breadcrumbs:** `src/lib/client/breadcrumbs.ts` — one pure function `breadcrumbsFor(path, data)` (+8 tests). Roots = rail destinations (Work, Chief, Inbox, Runs, Sessions, Work types, Tools, Settings); leaves = tab labels (inbox/settings from data.tab) or page titles (item title clipped to 44ch, work type label, session title). Crumb hrefs are a literal union (`CrumbHref`) so `resolve()` type-checks. Fallback paths get plain segments, no guessed links.
- **Read the data:** layout gets `page.data` (merged load data) and `page.url`; rail routes are decided in the layout (`hasRail = path in '/', '/chief', '/inbox'`).

## Geometry rules that came with it

- **Shared content line** on desktop: `main` padding-left `--sp-7 + 30px` = 58 from the canvas → content starts at x=114 for every surface (the old `.page { padding-left: 30px }` was folded into `main`). `.crumb-bar` uses the same left padding so crumb text sits on the same line.
- **Chief transcript gutter flattened** to that line: `.home-log` / `.bench-log` bleed 14px (`margin-left:-14px; padding-left:14px`) so the 14px turn-bar gutter hangs INSIDE the scroller (bar at 100, visible — the old negative-margin msg box at the padding-box edge could sit right at the clip boundary); `.home-log .msg` / `.bench-log :global(.msg)` get `margin-left:0` so message text, greeting card box, empty state, composer, top kicker and foot ALL start at 114 (the eyebrow misalignment: kicker used to sit 30px left of the card).
- **Rail geometry:** the rail column is a direct grid column of `.work-grid`, so it spans viewport top→bottom (`top:0; height:100vh`); padding-top 18px + 29px toggle bar + 38px margin-bottom ⇒ first rail card top lands on main's first content row (85 = 65 crumb band + 20 main padding); toggle vertically centred in the crumb band. On ≤860px the sidebar stacks as a band under the page.
- **Viewport-fill behaviour:** `@media (min-width: 861px) and (min-height: 620px) { .work-grid.has-rail { height:100vh; grid-template-rows: minmax(0,1fr) } }` — the workspace routes fill the viewport and scroll internally; elsewhere the document scrolls (replaces the old `main:has(> .home)` rule).
- Pages no longer have `<div class="page">` wrappers (13 removed) — `main` is the page container; `chat/[key]` keeps `.chat-page` as its own 900px column.

## Supersedes

- `rules/match-chief-s-gutter-via-page-inset-wrap-all` — the `.page` wrapper is gone; the inset lives on `main`.
- `learnings/right-rail-full-height-head-in-grid` — the rail is a layout grid column now, not a grid area inside the page; the head can never duck it again.
- Part of `learnings/rail-modules-inject-per-page-via-before-snippet` — the `<Rail>` `before` snippet still carries the DirectSessionsPanel, but the whole `<Rail>` now travels through PageRail.

Verification: Playwright sweep 12 routes × 6 viewports (1440×900, 1440×1400, 1376×1000, 1376×700, 780×800, 400×800): no horizontal overflow, rail 56px, crumb bar present, rail column 312. Closed state: scrollWidth == clientWidth on /, /chief, /inbox (also fixes [[an-invisible-tooltip-at-the-right-edge-spawns-a]]). Gate: 755 tests, svelte-check 0/0, build green.
