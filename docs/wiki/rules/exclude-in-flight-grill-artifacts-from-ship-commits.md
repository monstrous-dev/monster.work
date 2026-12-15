---
type: Rule
title: Exclude in-flight grill artifacts from ship commits
description: When committing a ship, deliberately leave `CONTEXT.md` and `docs/adr/` out of the commit if they are in-flight artifacts from an active grill session — only co
tags: [release, git]
timestamp: "2026-12-15T10:15:52.467Z"
---

# Exclude in-flight grill artifacts from ship commits

When committing a ship, deliberately leave `CONTEXT.md` and `docs/adr/` out of the commit if they are in-flight artifacts from an active grill session — only commit app changes plus wiki sync. Evidence: 0.7.0 push `80f0196` excluded them intentionally.
