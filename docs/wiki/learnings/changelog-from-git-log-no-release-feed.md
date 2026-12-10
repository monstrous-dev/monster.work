---
type: Learning
title: Changelog can come from git log, no release feed needed
description: "The checkout itself serves as the release history: `git log --oneline <running>..origin/main` gives the commits in a pending update, so no maintained notes feed"
tags: [updater, changelog]
timestamp: "2026-12-10T10:20:02.225Z"
---

# Changelog can come from git log, no release feed needed

The checkout itself serves as the release history: `git log --oneline <running>..origin/main` gives the commits in a pending update, so no maintained notes feed is required. Fallback plan if non-technical users arrive: a human-written WHATSNEW.md that the version check prefers over git log when present.
