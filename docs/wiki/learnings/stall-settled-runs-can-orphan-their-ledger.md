---
type: Learning
title: Stall-settled zeroshot runs can orphan their ledger
description: "Runs settled by the idle watchdog can finish with `runId: null`, leaving their `~/.zeroshot/<runId>.db` SQLite ledger unreachable from `/session` and the logs e"
tags: [zeroshot, logging, stall-settlement]
timestamp: "2026-12-16T09:43:40.626Z"
---

# Stall-settled zeroshot runs can orphan their ledger

Runs settled by the idle watchdog can finish with `runId: null`, leaving their `~/.zeroshot/<runId>.db` SQLite ledger unreachable from `/session` and the logs endpoints. Root cause: no zeroshot run id is recorded for the app ledger row in that path.

Fixing the stall-settle path to always capture the run id (or a cleanup sweep for orphaned ledgers) is the natural next step.
