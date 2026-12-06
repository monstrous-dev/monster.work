---
type: Learning
title: Badge placement planner semantics
description: Per-mark `"badge"` values (`tl tr bl br l r t b none`) are honored via a +25 scoring head start for the requested corner; if that spot would overlap content, th
tags: [ainotate, annotate, badges]
timestamp: "2026-12-06T10:06:40.686Z"
---

# Badge placement planner semantics

Per-mark `"badge"` values (`tl tr bl br l r t b none`) are honored via a +25 scoring head start for the requested corner; if that spot would overlap content, the planner skips it and picks the least-covering free spot. Fallback is therefore "least-covering", not strictly br-second — dense frames may pick a side edge.
