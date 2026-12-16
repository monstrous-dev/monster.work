---
type: Entity
title: breadcrumbsFor — breadcrumb trail resolver
description: Pure module that derives the `.crumb-bar` trail from `path` + `page.data` for the whole app, covered by 8 unit tests.
tags: [frontend, navigation, routing]
timestamp: "2026-12-16T10:28:20.779Z"
---

# breadcrumbsFor — breadcrumb trail resolver

Pure module that derives the `.crumb-bar` trail from `path` + `page.data` for the whole app, covered by 8 unit tests.

Trails: `Work / Board`, `Chief`, `Inbox / Urgent`, `Inbox / Backlog`, `Inbox / <item title>`, `Runs`, `Runs / Session / <title>`, `Sessions`, `Sessions / <chat title>`, `Work types / <label>`, `Tools`, `Settings / <runtime tab>`.

Convention: every parent crumb is a link, the last is plain text, and long titles clip to one line. Add a new route by extending this module — don't hand-build breadcrumbs in the page.
