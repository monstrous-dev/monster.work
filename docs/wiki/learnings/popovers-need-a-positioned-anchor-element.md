---
type: Learning
title: Popovers need a positioned anchor element
description: "Popover/absolute positioning in this UI falls back to the nearest positioned ancestor. `.switch-anchor` (home) has `position: relative`, but `.project-pick` (th"
tags: [frontend, css, popover]
timestamp: "2026-12-08T18:35:06.958Z"
---

# Popovers need a positioned anchor element

Popover/absolute positioning in this UI falls back to the nearest positioned ancestor. `.switch-anchor` (home) has `position: relative`, but `.project-pick` (the + new-project button) did not, so the popover anchored to a far ancestor and rendered below the fold.
