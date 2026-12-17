---
type: Decision
title: App header (data.monster-style) replaces the crumb bar; right sidebar on every page
description: **Decision (accepted, 2026-12-16, supersedes the crumb-bar version of the same day).** The layout's content header is now modelled on data.monster's app header 
tags: [layout, header, sidebar, breadcrumb, data.monster, adr]
resource: app/src/routes/+layout.svelte
status: accepted
supersedes: decisions/global-shell-lives-in-layout-svelte-crumb-bar-sidebar-column
timestamp: "2026-12-17T11:46:48.864Z"
---

# App header (data.monster-style) replaces the crumb bar; right sidebar on every page

**Decision (accepted, 2026-12-16, supersedes the crumb-bar version of the same day).** The layout's content header is now modelled on data.monster's app header — and the right sidebar is shown on every page, holding each page's secondary content.

## The header (`.app-header`, in `+layout.svelte` inside `.content-pane`)

- 41px total (`--topbar-h: 40px` + 1px hairline), translucent `--card / 0.97` with `backdrop-filter: blur(12px)`, hairline below.
- Left: the browser-style **back / forward history pair** (`.nav-history-group`, 28×24 buttons) + a `·` divider + the **section context chip** (`.header-context`, mono 11px, sunken) naming the rail destination (`Work`, `Chief`, `Inbox`, `Runs`, `Settings`, … via the layout's `sectionFor(path)`).
- Right: `SidebarNotifications` (bell; its panel now drops from the bell, absolute right-aligned — no longer fixed bottom-left), `ThemeToggle compact`, and a Settings ghost link (`.header-action`). The rail lost its Settings item and its foot; the bell + theme moved here.
- **No breadcrumb**: the crumb bar + `breadcrumbs.ts` (+ its tests) were removed. A page may still style its own `.crumb` link (work item) — nothing in app.css targets bare `.crumb` any more.

## Page eyebrows removed

Every page-head's kicker/eyebrow `<span class="kicker">` above the H1 is gone (Work, Mailbox, Workspace, Registry, Ledger, Chief, Workshop, Seed set, Work item, Raw session, Session chat, error status) + the work-types/[slug] in-page crumbs + the work item's back-crumb link + chief's `.home-top` kicker (`.home-top` now right-aligns the mode switch). Section/card kickers stay.

## Equal content gutters, managed by the layout

`+layout.svelte` owns `--content-gutter` on `.content-pane` (`sp-7` = 28px desktop, `sp-4` ≤860) and applies it to both `.app-header` and `main` — EQUAL on both sides (the old +30px left "chief gutter" inset is gone; content line is now rail 56 + 28 = 84). `.crumb-bar` and the main horizontal padding rules were removed from app.css.

## Sidebar on every route

- `.work-grid.has-rail` is unconditional (every page has the 312px sidebar column); the 3 workspace routes (`/`, `/chief`, `/inbox`) also get `.fills-viewport` — the 100vh/fixed-row media rule now targets that, so all other pages flow as documents with a sticky sidebar.
- Every page mounts `<PageRail label="…">`:
  - `/inbox/new`: Tips + "What happens next" pipeline (`.intake-aside` asides removed; `.intake-grid` one column)
  - `/work/[publicId]`: Execute / Item / Close / Updates (the old `.grid-2` aside; `.grid-2` wrapper removed)
  - `/work-types/[slug]`: `ChatDock` (old `.dock-col` 380px column; `.layout/.main-col/.dock-col` removed)
  - `/tools`: Project composition maps → compact `.rail-sfe` list
  - `/runs`: status filter chips → `.rail-filter` stacked chips
  - `/session/[publicId]`: Run picker + status meta → `Run` card
  - `/chat/[key]`: connection badge + description → `Session` card
  - `/sessions`: New chat CTA + description; `/projects`: registry note; `/work-types`: seed-set note; `/settings`: the tab bar → vertical section nav (`.rail .settings-tabs`); `+error`: `Where to go` links.
- **Sidebar footer** (`.rail-col-footer`): `work in progress · v<version>` bottom-right, version from `CHANGELOG[0]`; hidden in the collapsed 56px strip.

## Also in the same ship

- Intake New tab project-first modal: `/inbox/new?tab=new` with no project selected opens `.ui-dialog.pick-first` (ProjectPicker `modal` + `label` props; `.pick-pop.is-modal`) with search, chips, browse-and-register and "Register a new project…". Fires once per visit (`promptedForNew` effect).
- Rail geometry retuned for a 40px header: `.rail-col` padding-top 6, `.rail-col-bar` margin-bottom 26 → first rail card at y=61 = main's first content row; closed strip handle padding-top 4.

Verification: Playwright sweep — 15 routes × 4 viewports, sidebar column `[1036,0,312,1000]` with content on every route, no h-overflow, settings rail tab click navigates, modal fires, footer bottom-right and hidden closed; svelte-check 0/0, 747 tests, build green. Tests: run-watchdog/run-telemetry showed one-off 5s timeouts under parallel load (unrelated to frontend changes; pass solo and on re-run).
