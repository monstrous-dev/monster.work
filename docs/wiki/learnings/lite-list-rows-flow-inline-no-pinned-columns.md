---
type: Learning
title: Lite list rows flow inline, no pinned columns
description: "The lite list rows (transcript bullet items with a mono marker, e.g. file lists and step lists) are a **flowing line**, not a grid: `[28px mono marker][title][c"
tags: [css, layout, transcript, lists]
timestamp: "2026-12-11T10:58:17.371Z"
---

# Lite list rows flow inline, no pinned columns

The lite list rows (transcript bullet items with a mono marker, e.g. file lists and step lists) are a **flowing line**, not a grid: `[28px mono marker][title][chip][description]` left-to-right with a normal gap, wrapping like prose (0.6.5, 2026-12-10).

The rejected 3-column grid (`28px / minmax(0,1fr) / 200px`) pinned descriptions into a fixed 200px column at the far edge of the card — a short title dragged its description across the whole transcript. Do not reintroduce pinned description columns in list rows; let the description follow its title inline. Rows with a status keep their hairline; plain bullets stay bare.
