---
type: Learning
title: "Sidebar footer version is parsed from CHANGELOG[0]"
description: The `work in progress · vX.Y.Z` footer string in the sidebar does not read `package.json` — it derives the version from the top entry of `CHANGELOG.md`, and a p
timestamp: "2026-12-17T07:42:11.057Z"
---

# Sidebar footer version is parsed from CHANGELOG[0]

The `work in progress · vX.Y.Z` footer string in the sidebar does not read `package.json` — it derives the version from the top entry of `CHANGELOG.md`, and a parser test guards that format. Any version bump must add the `CHANGELOG.md` entry (and keep it in the expected shape) or the footer and test break together.
