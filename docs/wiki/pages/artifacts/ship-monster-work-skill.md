---
type: Artifact
title: ship-monster-work skill
description: New project skill at `.pi/skills/ship-monster-work/SKILL.md` (~86 lines), authored per the `write-a-skill` template and review checklist.
tags: [skills, devops, pi]
timestamp: "2026-12-10T10:33:11.067Z"
---

# ship-monster-work skill

New project skill at `.pi/skills/ship-monster-work/SKILL.md` (~86 lines), authored per the `write-a-skill` template and review checklist.

Covers: full gate order (check → test → build, including "a test that passes alone but fails the suite is still a failure"), changelog/version conventions, the local prod restart runbook (build → stop → detached start, verified-PID only, healthz + 204-vs-500 preflight), GitHub push + Railway deploy verification, the update flow contract, and folded-in e2e testing rules from `e2e-testing-patterns` with monster.work's port map (dev 47090 / prod 47190 / e2e 47290).
