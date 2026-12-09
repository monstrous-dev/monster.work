---
type: Learning
title: Sticky rail traps tooltip z-index
description: The sticky side rail creates its own stacking context, so tooltips inside it paint under main content even with a raised z-index. Fix requires lifting tooltip r
tags: [css, stacking-context]
timestamp: "2026-12-09T00:11:24.651Z"
---

# Sticky rail traps tooltip z-index

The sticky side rail creates its own stacking context, so tooltips inside it paint under main content even with a raised z-index. Fix requires lifting tooltip rules above the rail's stacking context, not just bumping z-index on the tooltip.
