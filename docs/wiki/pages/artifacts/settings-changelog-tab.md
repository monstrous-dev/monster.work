---
type: Artifact
title: Settings Changelog tab
description: Settings page gained an eighth tab (`?tab=changelog`) rendering every shipped version (0.1.0 → current) with Added/Changed/Fixed notes, Major/Minor/Patch badges
tags: [frontend, settings, changelog]
timestamp: "2026-12-10T10:33:11.137Z"
---

# Settings Changelog tab

Settings page gained an eighth tab (`?tab=changelog`) rendering every shipped version (0.1.0 → current) with Added/Changed/Fixed notes, Major/Minor/Patch badges derived from semver distance, and a "Running build" line showing the exact commit the page was built from.

Backed by a changelog file + parser with tests; served bundle was verified live on Railway (deploy `317b6fa5`).
