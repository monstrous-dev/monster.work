---
type: Learning
title: "Right-rail full height: head must live inside the workspace grid"
description: "The "right sidebar not full height" bug had two stacked causes on `.page` routes (board, inbox): (1) the page head (and the Inbox tabs band) sat ABOVE the `.wor"
tags: [frontend, css, rail, layout, grid]
timestamp: "2026-12-15T11:14:29.328Z"
---

# Right-rail full height: head must live inside the workspace grid

The "right sidebar not full height" bug had two stacked causes on `.page` routes (board, inbox): (1) the page head (and the Inbox tabs band) sat ABOVE the `.workspace` grid, so the rail column's hairline started below them — pixel-scan showed the divider starting at y=223 (board) / y=313 (inbox) vs y=109 in the chief reference; (2) `.rail-col` is `position: sticky; height: 100vh; margin-top: -20px`, so with its grid area starting mid-page its bottom overshot the fold by 91–163px, silently making the document scrollable (phantom page scroll). Fix: move the head (and tabs band) INSIDE `.workspace` as grid rows (`grid-template-rows: auto auto minmax(0,1fr)`, head r1, list-bar r2, list-col r3, rail-col `grid-row: 1/-1`) — the rail then spans the whole canvas exactly like chief's `.home`. Gotchas: the shared media rule `.home, .workspace { grid-template-rows: minmax(0,1fr) }` (min-width 861 ∧ min-height 620) silently clobbers multi-row templates — scope it to `.home` only; the ≤860px stack block must reset `grid-row: auto` for every placed child and `grid-template-rows: none`. Verification: probe `.rail-col` rect (top===0, bottom===vh) on /, /inbox, /chief at a tall viewport + the 120-check rail audit.
