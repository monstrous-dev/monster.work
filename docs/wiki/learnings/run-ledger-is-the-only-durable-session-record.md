---
type: Learning
title: Run ledger is the only durable session record
description: "zeroshot persists the worker session id (`~/.claude-zeroshot/store.db`, `tasks.session_id` — usually NULL for pi) but no session file: under `--no-session` pi r"
tags: [zeroshot, ledger, pi]
timestamp: "2026-12-15T18:02:23.051Z"
---

# Run ledger is the only durable session record

zeroshot persists the worker session id (`~/.claude-zeroshot/store.db`, `tasks.session_id` — usually NULL for pi) but no session file: under `--no-session` pi runs purely in-memory (verified by full-disk search for a recent worker id — zero hits). The durable transcript lives in the run ledger `~/.zeroshot/<runId>.db`, which the 0.9.5 ledger-seed chat already replays.
