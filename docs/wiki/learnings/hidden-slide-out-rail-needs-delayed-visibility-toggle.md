---
type: Learning
title: Hidden slide-out rail needs delayed visibility toggle
description: When the sidebar rail slides out (closed), the closed state measures correctly (~1px rail), but the rail's internal button remains in the accessibility tree and
tags: [accessibility, sidebar, css]
timestamp: "2026-12-08T18:44:05.722Z"
---

# Hidden slide-out rail needs delayed visibility toggle

When the sidebar rail slides out (closed), the closed state measures correctly (~1px rail), but the rail's internal button remains in the accessibility tree and hit-tests behind `<main>`. Fix: apply a delayed `visibility: hidden` on the closed state so the off-canvas rail leaves both the a11y tree and hit-testing.

Verify with the full cycle: close → 1px + out of hit-testing, handle click → back to 68px, state persisted.
