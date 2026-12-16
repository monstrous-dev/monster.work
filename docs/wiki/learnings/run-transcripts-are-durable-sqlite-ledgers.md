---
type: Learning
title: Run transcripts are durable SQLite ledgers, but stall-settled runs are orphaned
description: Every zeroshot run persists a full transcript ledger as plain SQLite at `~/.zeroshot/<runId>.db`, kept forever — including worker/validator text, tool calls wit
tags: [transcript, sqlite, stall, session-terminal]
timestamp: "2026-12-15T18:06:29.456Z"
---

# Run transcripts are durable SQLite ledgers, but stall-settled runs are orphaned

Every zeroshot run persists a full transcript ledger as plain SQLite at `~/.zeroshot/<runId>.db`, kept forever — including worker/validator text, tool calls with commands/results, and lifecycle events. Workers run `--no-session`, so pi's internal entries (thinking blocks, compaction state) are not recorded; the ledger is the cluster's message stream, same substance as `/session/<id>` renders.

Gap: when a run is stall-settled, zeroshot's run id never lands on the monster.work run row (`runId: null`), so `/session`, the logs endpoint, and chat-seed can't locate the ledger even though it exists. Affected: runs 40/42–45 (ledgers `mega-aether-71`, `wandering-hall-93`, `cobalt-spark-80`, `mega-beacon-34`). Runs that settle normally map correctly.
