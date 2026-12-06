---
type: Learning
title: monsterlook ctx.rects placement + busyness fallback
description: In `monsterlook`, the look function receives `ctx.rects` (resolved mark rects) in the render context, so a look can pin decorations (e.g. numbered discs) inside
tags: [monsterlook, rendering]
timestamp: "2026-12-06T10:11:23.536Z"
---

# monsterlook ctx.rects placement + busyness fallback

In `monsterlook`, the look function receives `ctx.rects` (resolved mark rects) in the render context, so a look can pin decorations (e.g. numbered discs) inside a section's own bounding box top-right with a small inset. A pixel-busyness check (dark-pixel density) on the page image guards the chosen corner: if it would cover text/icons, fall back to the planner's clear spot on the box edge.
