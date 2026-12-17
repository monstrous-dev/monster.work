---
type: Rule
title: "Changelog version edits: verify the heading you anchor on"
description: "While shipping 0.14.2, a scripted changelog edit anchored on the wrong `## Added` heading and inserted the pi-log bullet into 0.14.1's section, with no `## [0.1"
tags: [changelog, releases, deploy]
timestamp: "2026-12-17T13:54:44.639Z"
---

# Changelog version edits: verify the heading you anchor on

While shipping 0.14.2, a scripted changelog edit anchored on the wrong `## Added` heading and inserted the pi-log bullet into 0.14.1's section, with no `## [0.14.2]` heading created at all — the shipped bundle said v0.14.1 with the feature unlabeled. When editing versioned changelogs programmatically, assert the target heading exists and re-verify the served bundle contains the new version string after deploy.
