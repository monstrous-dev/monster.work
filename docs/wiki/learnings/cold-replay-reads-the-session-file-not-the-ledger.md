---
type: Learning
title: Cold replay reads the session file, not the ledger
description: Since 0.6.4, cold-session canvas replay reads the session file itself (full fidelity, so `/resume` shows real transcripts), and `/new` writes a `session` bounda
tags: [replay, sessions]
timestamp: "2026-12-10T14:05:19.655Z"
---

# Cold replay reads the session file, not the ledger

Since 0.6.4, cold-session canvas replay reads the session file itself (full fidelity, so `/resume` shows real transcripts), and `/new` writes a `session` boundary marker into the ledger that the replay cuts at. Bug it fixed: replay read the row's whole ledger and resurfaced the previous conversation after `/new`.
