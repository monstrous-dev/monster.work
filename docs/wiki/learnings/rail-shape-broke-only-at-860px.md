---
type: Learning
title: The rail's shape broke only at the 860px breakpoint — desktop was already invariant
description: "The pre-0.7.1 CSS had a `@media (max-width: 860px)` block that rebuilt `.rail-shell` as a horizontal sticky top bar (row direction, height auto, bottom border) "
tags: [frontend, css, responsive, rail, probing]
timestamp: "2026-12-15T10:24:45.365Z"
---

# The rail's shape broke only at the 860px breakpoint — desktop was already invariant

The pre-0.7.1 CSS had a `@media (max-width: 860px)` block that rebuilt `.rail-shell` as a horizontal sticky top bar (row direction, height auto, bottom border) and collapsed `.shell` to a single grid column — so on narrow windows the "app sidebar" vanished into a top strip. The rail's desktop shape (sticky 100vh, 56px column) was already correct on every route (verified by probing all routes at 1440×900: height always === vh, toggle pinned at the foot); the only real breach was this breakpoint. Removing the rail rules from that block (keeping only the tooltip suppression and the smaller main padding) restores the invariant at 400px and 780px. Probe pattern: boot the built server with `PORT=47290 MONSTER_LOCAL_UI=1 MONSTER_NO_PROCESSOR=1 MONSTER_NO_DEMO=1 MONSTER_WORK_HOME=e2e/.ledger` and measure `.rail-shell`'s rect per route.
