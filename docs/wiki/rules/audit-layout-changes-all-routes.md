---
type: Rule
title: Before shipping layout changes, audit all routes × viewports for rail shape and horizontal overflow
description: "When touching layout, run the audit sweep: every route × 4 viewports (1440/1440-tall/780/400), checking rail geometry (56px sticky column, height = viewport) an"
tags: [audit, frontend]
timestamp: "2026-12-15T10:55:48.382Z"
---

# Before shipping layout changes, audit all routes × viewports for rail shape and horizontal overflow

When touching layout, run the audit sweep: every route × 4 viewports (1440/1440-tall/780/400), checking rail geometry (56px sticky column, height = viewport) and horizontal overflow. Evidence: one sweep caught 14 overflow failures across 30 routes that per-page checks would have missed (v0.7.2, 120/120 checks).
