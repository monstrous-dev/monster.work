---
type: Rule
title: Never write CSS via heredoc — use the edit tool
description: In this project, heredoc-based shell writes of CSS blocks silently vanish or fail on nesting (large bodies never land, nested probes trip). Verified several tim
tags: [tooling, css, workflow]
timestamp: "2026-12-09T00:11:24.625Z"
---

# Never write CSS via heredoc — use the edit tool

In this project, heredoc-based shell writes of CSS blocks silently vanish or fail on nesting (large bodies never land, nested probes trip). Verified several times in one styling session. Always apply CSS/markup changes with the edit tool; never heredoc multi-line styles.
