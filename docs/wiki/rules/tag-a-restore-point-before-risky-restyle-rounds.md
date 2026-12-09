---
type: Rule
title: Tag a restore point before risky restyle rounds
description: "For risky UI/CSS rounds: commit pending dirty work, push a tag like `restore/<round-name>` to GitHub, then branch (e.g. `chat-readability`) and implement. Evide"
tags: [workflow, git]
timestamp: "2026-12-09T05:17:17.737Z"
---

# Tag a restore point before risky restyle rounds

For risky UI/CSS rounds: commit pending dirty work, push a tag like `restore/<round-name>` to GitHub, then branch (e.g. `chat-readability`) and implement. Evidence: this round repaired a corrupted `app.css` and replaced a prior restyle — a clean tag on origin made the rollback option trivially available for review.
