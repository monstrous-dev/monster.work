---
type: Learning
title: Mobile grid overrides lose to desktop parent-scoped selectors
description: "Desktop rules like `.workspace > .board-col` (specificity 0,2,0) beat a flat mobile override `.board-col` (0,1,0), so the board kept `grid-row: 2 / -1` at 390px"
tags: [css, mobile]
timestamp: "2026-12-15T17:47:59.054Z"
---

# Mobile grid overrides lose to desktop parent-scoped selectors

Desktop rules like `.workspace > .board-col` (specificity 0,2,0) beat a flat mobile override `.board-col` (0,1,0), so the board kept `grid-row: 2 / -1` at 390px and the page header auto-placed below content. Mobile overrides must match or exceed the desktop selector's specificity (e.g. repeat the parent scope) or auto-placement breaks.
