---
type: Learning
title: "Settings page: eight tabs, one Gestalt skeleton"
description: Settings tabs are now Connection | Pairing | Checks | Runtime | Advanced | Storage | Demo | Changelog (SETTINGS_TABS in settings-url.ts is the single list), rendered in the segmented tab pattern. Every tab renders the same skeleton: section kicker → rows → one primary. Tests reference this tab set — update accordingly when tabs change.
tags: [settings, gestalt, tests]
timestamp: "2026-12-11T10:55:22.504Z"
---

# Settings page: eight tabs, one Gestalt skeleton

Settings tabs are now **Connection | Pairing | Checks | Runtime | Advanced | Storage | Demo |
Changelog** (0.6.0 added Changelog, parsed at build time from `app/CHANGELOG.md`; the list lives
in `SETTINGS_TABS`, `settings-url.ts` — one place to extend). The tab row renders the shared
segmented pattern, not the old chip pills (the original six-tab chip row is retired — see
[[one-shared-tabs-recipe-drives-every-surface]]). Every tab renders the same skeleton: section
kicker → rows → one primary. Tests reference this tab set — update accordingly when tabs change.
