---
type: Rule
title: Keep legacy zeroshot artifacts after engine removal
description: When removing an execution engine, deliberately keep legacy type names, receipt/ledger rendering, and format labels so historical runs stay readable. The surviv
tags: [migration, legacy-compat]
timestamp: "2026-12-17T12:30:53.066Z"
---

# Keep legacy zeroshot artifacts after engine removal

When removing an execution engine, deliberately keep legacy type names, receipt/ledger rendering, and format labels so historical runs stay readable. The surviving 'zeroshot' references are a defined keep-list; deletion sweeps should not touch them.
