---
type: Rule
title: Run clean end-to-end tests when DOM state looks polluted
description: When a live browser test shows inexplicable UI state (e.g., a grep for the app source hits unrelated code like pi's TUI), don't debug the polluted page — run a 
tags: [testing]
timestamp: "2026-12-10T14:05:19.677Z"
---

# Run clean end-to-end tests when DOM state looks polluted

When a live browser test shows inexplicable UI state (e.g., a grep for the app source hits unrelated code like pi's TUI), don't debug the polluted page — run a clean end-to-end test: fresh session row, one real message, then the action under test. Evidence: three test generations on one row made `/new` look broken after the server fix was already correct.
