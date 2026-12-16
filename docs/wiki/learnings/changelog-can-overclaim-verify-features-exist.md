---
type: Learning
title: Changelog can overclaim — verify features exist in code
description: The 0.9.5 changelog claimed a sessionless-terminal 409 that was never implemented. When touching a release, verify claimed features actually exist before shippi
tags: [process]
resource: app/CHANGELOG.md
timestamp: "2026-12-15T19:29:30.252Z"
---

# Changelog can overclaim — verify features exist in code

The 0.9.5 changelog claimed a sessionless-terminal 409 that was never implemented. When touching a release, verify claimed features actually exist before shipping; a mid-commit test failure was a race on the changelog file, fixed forward.
