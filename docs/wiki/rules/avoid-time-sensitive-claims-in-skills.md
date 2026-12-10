---
type: Rule
title: Avoid time-sensitive claims in skills
description: When writing skills, reference *files/contracts* to check for (e.g. `updates.ts`, `/api/update/*`) instead of stating current status ("the updater is WIP") so t
tags: [skills, convention]
timestamp: "2026-12-10T10:33:11.555Z"
---

# Avoid time-sensitive claims in skills

When writing skills, reference *files/contracts* to check for (e.g. `updates.ts`, `/api/update/*`) instead of stating current status ("the updater is WIP") so the skill can't become stale or lie after refactors.
