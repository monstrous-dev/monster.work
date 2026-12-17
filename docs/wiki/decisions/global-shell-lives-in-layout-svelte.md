---
type: Decision
title: "Global shell lives in +layout.svelte: app header + sidebar column slot (PageRail)"
description: "**Decision (accepted, 2026-12-16).** `+layout.svelte` owns the entire app frame; pages only draw their content blocks inside the layout's `<main>`."
tags: [layout, shell, sidebar, app-header, svelte, sveltekit, adr]
status: accepted
resource: app/src/routes/+layout.svelte
timestamp: "2026-12-17T11:46:48.864Z"
---

# Global shell lives in +layout.svelte: app header + sidebar column slot (PageRail)

**Decision (accepted, 2026-12-16).** `+layout.svelte` owns the entire app frame; pages only draw their content blocks inside the layout's `<main>`.

## The shell (in `+layout.svelte`)

```
.shell (56px rail left | .canvas column)
  .rail-shell        (icon nav — unchanged; notifications/theme/settings live in the header now)
  .canvas
    .work-grid.has-rail (max-width 1440, centred; ALWAYS two columns: minmax(0,1fr) 312px + padding-right sp-7;
                         .is-railcol-closed → minmax(0,1fr) 56px + padding-right 0;
                         .fills-viewport → the workspace routes' 100vh internal scroll, opt-in)
      .content-pane (flex column: .app-header + <main>; owns --content-gutter)
        header.app-header — browser-style back/forward pair · section context chip · actions
        main              — THE shared page container
      aside.rail-col      — the right sidebar on EVERY route: toggle, reopen handle, railSlot
                           content, and the footer note "work in progress · v{appVersion}"
```

- **App header, not a breadcrumb trail** (0.10.1, second shell round): a translucent 32px bar (`--topbar-h` + 1px hairline) modelled on the data.monster site (learnings/header-styling-reference-data-monster-copy). Left: a bordered back/forward history group (`window.history.back()/forward()`) then a `·` divider and one **section context chip** — `sectionFor(path)` names the rail destination the route belongs to (Work, Chief, Inbox, Work types, Runs, Projects, Sessions, Tools, Settings). Right: the notification bell (`SidebarNotifications`), the compact theme toggle and a ghost Settings link — all moved out of the old rail foot. **No breadcrumb**: the chip names the destination once; `breadcrumbsFor` and `src/lib/client/breadcrumbs.ts` (+tests) were deleted (rules/page-headers-no-eyebrow-no-breadcrumb).
- **Sidebar on every route:** `hasRail` is gone — `.work-grid.has-rail` renders unconditionally, so Settings, the error page and every future page get the right rail. What changes per route is only viewport-fill: `.fills-viewport` is opted in by `/`, `/chief`, `/inbox` (learnings/viewport-fill-opted-in-via-fills-viewport); everything else scrolls as a document with the rail sticky.
- **Sidebar content slot:** `src/lib/client/rail-slot.svelte.ts` holds `{ label, content: Snippet|null }`; a page mounts `<PageRail label="…">…</PageRail>` (renders no DOM, registers the children snippet in an `$effect` and clears it on unmount guarded by identity). `+layout.svelte` renders the slot inside the layout-owned `<aside class="rail-col">` — the aside, hairline, collapse toggle and handle are drawn once; pages supply only their cards (the chief's `before` snippet still carries the DirectSessionsPanel). New rail cards this round: runs status filter, tools SFE map list, settings section nav, error-page links, session run picker, plus the pre-existing intake/work/work-type/chat cards.
- **Content gutter is the layout's:** the `.content-pane` sets `--content-gutter` (desktop `--sp-7` 28px, `≤860px` `--sp-4` 16px) and both `.app-header` and `main` pad with it — equal on both sides, defined once here, never per page (rules/content-gutters-equal-both-sides-global-layout; rules/align-every-surface-to-the-shared-content-line).
- **Version footer:** the sidebar footer reads `appVersion` from `CHANGELOG[0]` (`$lib/client/changelog`) — one source of truth for the build note (learnings/app-version-is-sourced-from-changelog-0).

## Geometry rules that came with it

- **Rail alignment:** `.rail-col` padding-top 2 + toggle bar 29 + margin-bottom 22 = 53, so the first rail card lands on `main`'s first content row under the 33px header band (`--topbar-h` 32 + 1 hairline). The offsets are hand-coupled to that var (learnings/header-height-one-var-rail-offsets-coupled); new rail-col children must be hidden in the closed 56px strip (rules/hide-rail-col-children-collapsed-strip).
- **Viewport-fill behaviour:** `@media (min-width: 861px) and (min-height: 620px) { .work-grid.fills-viewport { height:100vh; grid-template-rows: minmax(0,1fr) } }` — only the opted-in workspace routes scroll internally; elsewhere the document scrolls.
- Pages have no `<div class="page">` wrappers — `main` is the page container; `chat/[key]` keeps `.chat-page` as its own 900px column.
- The closed strip must never overflow: edge-hugging tooltips flip left (learnings/an-invisible-tooltip-at-the-right-edge-spawns-a), and the footer is suppressed under `.is-railcol-closed`.

## Supersedes

- `rules/match-chief-s-gutter-via-page-inset-wrap-all` — the `.page` wrapper is gone, and since the symmetric-gutter round the old +30px asymmetric inset is gone too (the gutter is `--content-gutter`, equal on both sides).
- `learnings/right-rail-full-height-head-in-grid` — the rail is a layout grid column now, not a grid area inside the page.
- Part of `learnings/rail-modules-inject-per-page-via-before-snippet` — the `<Rail>` `before` snippet still carries the DirectSessionsPanel, but the whole `<Rail>` now travels through PageRail.
- The first shell round's **crumb bar** (commit `eb5e828`) — replaced within the day by the app header when the user asked for data.monster's header with no breadcrumb and no eyebrow labels.

Verification: Playwright sweep 12 routes × 6 viewports (1440×900, 1440×1400, 1376×1000, 1376×700, 780×800, 400×800): no horizontal overflow, rail 56px, header present, rail column 312. Closed state: scrollWidth == clientWidth (rules/gate-layout-shell-changes-with-a-route-viewport). Gate: tests, svelte-check, build green.
