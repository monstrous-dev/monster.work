---
type: Rule
title: Restore test artifacts so the tree carries only intended changes
description: After a test pass, `test-results/` and screenshot output are regenerated noise. Restore them (checkout/discard) so the working tree contains only the real chang
tags: [testing, convention, git]
timestamp: "2026-12-15T12:54:38.787Z"
---

# Restore test artifacts so the tree carries only intended changes

After a test pass, `test-results/` and screenshot output are regenerated noise. Restore them (checkout/discard) so the working tree contains only the real change set — in this case the wiki-recap docs.

Evidence: this verification turn ended with artifacts restored and only wiki-recap changes remaining.
