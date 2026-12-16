---
type: Learning
title: "Right-rail full height: absorbed by the layout-owned shell"
description: The "right sidebar not full height" bug class is structurally fixed since the 2026-12-16 shell round — the rail column is a direct grid column of the layout-owned .work-grid (top:0, height:100vh), so no page-level grid area can start below the head or overshoot the fold.
tags: [frontend, css, rail, layout, grid]
timestamp: "2026-12-16T10:27:29.233Z"
---

# Right-rail full height: absorbed by the layout-owned shell

The "right sidebar not full height" bug class is structurally fixed since the 2026-12-16 shell round ([[global-shell-lives-in-layout-svelte-crumb-bar]]): the rail column is now a direct grid column of the layout-owned `.work-grid` (`aside.rail-col`, `top: 0; height: 100vh`), so it always spans viewport top→bottom. The page head and tabs band sit inside the layout's `.content-pane` above `main` — no page-level grid area can start below them or overshoot the fold.

Historical (pre-shell, for the record): the bug had two stacked causes on `.page` routes (board, inbox) — the head (and Inbox tabs band) sat ABOVE the per-page `.workspace` grid so the divider started mid-page (y=223/313 vs y=109), and `.rail-col`'s sticky 100vh with a mid-page grid start overshot the fold by 91–163px, silently making the document scrollable. The fix then was placing head/tabs as grid rows inside `.workspace`; the gotchas were the shared media rule (`grid-template-rows: minmax(0,1fr)`) clobbering multi-row templates and the ≤860px stack needing `grid-row: auto` resets. All of that CSS is gone with the shell.
