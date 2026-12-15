---
type: Learning
title: "Overflow fix: scroll wrappers need max-width:100% inside content-sized parents"
description: "A `.ui-table-scroll` wrapper only constrains its child if it is itself constrained. In parents that size to content — e.g. a column flex with `align-items: flex"
tags: [css, overflow, layout]
timestamp: "2026-12-15T10:55:48.358Z"
---

# Overflow fix: scroll wrappers need max-width:100% inside content-sized parents

A `.ui-table-scroll` wrapper only constrains its child if it is itself constrained. In parents that size to content — e.g. a column flex with `align-items: flex-start` (`.settings-section`) — the wrapper grows to the table's intrinsic width and the page still overflows. Adding `max-width: 100%` on the wrapper fixes this universally.

Related floors now in place: shared `Table.svelte` wraps tables in `.ui-table-scroll`; inbox scope select capped at 260px; work-type card grid uses `min(320px, 100%)` instead of a hard 320px floor.
