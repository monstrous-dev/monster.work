---
type: Learning
title: Measuring hidden elements picks the wrong target in closed-state layouts
description: When verifying geometry of the minimized sidebar, the element grab picked the hidden toggle instead of the reopen handle, yielding bogus coordinates. Measure th
tags: [frontend, measurement]
timestamp: "2026-12-08T22:40:20.218Z"
---

# Measuring hidden elements picks the wrong target in closed-state layouts

When verifying geometry of the minimized sidebar, the element grab picked the hidden toggle instead of the reopen handle, yielding bogus coordinates. Measure the actually-visible control for each state (open vs. closed) separately to verify alignment contracts.
