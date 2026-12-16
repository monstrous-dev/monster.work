---
type: Rule
title: Fallback DOM audit when vision review is unavailable
description: When screenshot/vision review fails (harness drops image attachments, image MCP times out at 60s), don't guess from images — run a real-browser DOM audit across
tags: [ux, audit, testing]
timestamp: "2026-12-15T16:27:03.843Z"
---

# Fallback DOM audit when vision review is unavailable

When screenshot/vision review fails (harness drops image attachments, image MCP times out at 60s), don't guess from images — run a real-browser DOM audit across every route at three widths (1440 / 860 / 390) measuring horizontal overflow, clipped text, contrast ratios, heading order, unnamed controls, tiny fonts and tap-target sizes, plus a copy/flow read of each surface.

Evidence: this pass (21 routes × 63 page loads) surfaced the 390px Settings overflow, low `--tag` contrast and an h1→h5 heading jump that a purely visual read would likely have missed or mis-attributed. Re-run the audit after the fixes to confirm each finding clears rather than trusting the patch.
