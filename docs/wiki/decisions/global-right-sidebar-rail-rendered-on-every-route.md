---
type: Decision
title: Global right sidebar rail rendered on every route
description: "The app shell (`+layout.svelte`) renders the two-column `.work-grid.has-rail` canvas unconditionally, so every route — including Settings, the error page and future pages — has the right sidebar (312px, collapsible). Page secondary content lives there as cards."
tags: [layout, shell, sidebar, svelte, sveltekit]
status: accepted
resource: app/src/routes/+layout.svelte
timestamp: "2026-12-17T11:46:48.864Z"
---

# Global right sidebar rail rendered on every route

The app shell (`+layout.svelte`) now renders the two-column `.work-grid.has-rail` canvas unconditionally, so every route — including Settings, error page, and non-workspace pages — has a right rail. Page-level secondary content that used to live inline (intake tips/pipeline, work detail Execute/Item/Close/Updates, work-type ChatDock, tools SFE composition maps, runs filter chips, session run picker, chat/sessions/projects meta cards, settings tab bar) was moved into that rail and the old two-column wrappers (`.layout`, `.main-col`, `.dock-col`, `.intake-aside`) were deleted — generic helpers `.grid-2` and `.intake-grid` survive where a page still needs a multi-column block grouping.

This is the standing convention going forward: new secondary/contextual UI for a page belongs in the rail as a card, not in an inline aside or extra grid column.
