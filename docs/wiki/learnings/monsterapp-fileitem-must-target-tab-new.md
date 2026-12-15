---
type: Learning
title: MonsterApp.fileItem must target ?tab=new
description: `/inbox/new` now defaults to the Backlog tab; the intake filing form lives at `?tab=new`. The `MonsterApp.fileItem` e2e page object also had to switch from `get
tags: [e2e, intake]
timestamp: "2026-12-15T10:09:15.859Z"
---

# MonsterApp.fileItem must target ?tab=new

`/inbox/new` now defaults to the Backlog tab; the intake filing form lives at `?tab=new`. The `MonsterApp.fileItem` e2e page object also had to switch from `getByLabel('Title'/'Goal')` to current form selectors after the Dec 8 filing-form rework — spec-vs-UI drift from earlier reworks left 3 other pre-existing e2e failures (projects Browse button, runs chip filter, work-types save toast).
