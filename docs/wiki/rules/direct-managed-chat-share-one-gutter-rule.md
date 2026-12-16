---
type: Rule
title: Direct and managed chat must share one gutter/message rule set
description: Direct mode and managed chat transcript layouts are kept in parity by sharing the same CSS rather than maintaining direct-only overrides. `.bench-log` is aligne
timestamp: "2026-12-16T08:45:02.830Z"
---

# Direct and managed chat must share one gutter/message rule set

Direct mode and managed chat transcript layouts are kept in parity by sharing the same CSS rather than maintaining direct-only overrides. `.bench-log` is aligned to `.home-log`: 24px turn rhythm, 14px left gutter, `--sp-5` right gutter, hidden x-overflow.

When changing the transcript gutter, update the shared message rules (`.msg`, `.msg-head`, `.msg-role`, `.msg-body`, `.chips`) — not a direct-mode copy. Direct-only overrides were deleted for this reason. Verified by measuring live geometry: same 98px card inset / 84px composer edge in both modes.
