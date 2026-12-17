---
type: Learning
title: An invisible tooltip at the right edge spawns a horizontal scrollbar
description: An invisible tooltip at the right edge spawns a horizontal scrollbar
tags: [css, tooltip, scrollbar, rail, frontend, bug]
resource: app/src/app.css
timestamp: "2026-12-16T10:26:51.428Z"
---

# An invisible tooltip at the right edge spawns a horizontal scrollbar

**Bug (2026-12-16):** closing the right sidebar on `/chief` (or `/`, `/inbox`) produced a horizontal scrollbar at the bottom of the page — `document.scrollingElement.scrollWidth` 1476 vs 1376 viewport (+100px), yet no element's own rect exceeded the viewport.

**Cause:** the closed sidebar is a 56px strip hugging the viewport's right edge; the reopen button (`.rail-col-handle`) lives in it centered. Its hover tooltip is a `::after` pseudo-element with `content: attr(data-tip); left: calc(100% + 10px); opacity: 0; pointer-events: none`. An `opacity: 0` pseudo-element still takes layout space — positioned 10px right of a button that is ~12px from the viewport edge, a ~95px tooltip sticks ~100px past the viewport and the document becomes horizontally scrollable even while the tooltip is invisible.

**Fix:** for the handle (the only control at the right edge) the tooltip opens to the **left**: `left: auto; right: calc(100% + 10px)` and the entrance slide goes `+4px → 0`. Toggle (open sidebar, tooltip opens into the sidebar area) unchanged.

**Rule:** tooltips/popovers anchored with `left: 100%` must flip at the viewport's right edge regardless of `opacity`/`visibility` — hidden-but-laid-out boxes still create scrollbars. When a scrollbar appears with no rect overflowing, check pseudo-elements (`getComputedStyle(el, '::after')`) and negative-margin / grid-overflow strips before changing any layout widths. Verify with `document.documentElement.scrollWidth === clientWidth` under hover and non-hover states. The 0.10.1 app-header round re-applied the same flip to the notification bell in `.app-header-actions` (the header's rightmost control, tooltip opens left).
