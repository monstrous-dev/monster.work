---
type: Learning
title: Zeroshot workers are sessionless by design
description: Zeroshot's pi adapter launches workers with `--no-session` (required flag in its contract), so worker session ids in the ledger are ephemeral — no session file 
tags: [zeroshot, pi, sessions]
timestamp: "2026-12-15T17:47:59.139Z"
---

# Zeroshot workers are sessionless by design

Zeroshot's pi adapter launches workers with `--no-session` (required flag in its contract), so worker session ids in the ledger are ephemeral — no session file ever exists to fork or for a terminal to resume. Transcript continuity must come from the ledger (durable), e.g. seeding via `appendMessage`. Terminal honestly returns 409 on sessionless runs.
