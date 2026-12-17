---
type: Learning
title: Gate-less approve fallback didn't settle the run row
description: The gate-less approve/reject fallback settles the *item* but never the *run row* — a run can stay `review` in the ledger while its item is `done`. Fixed in 0.15
tags: [bugfix, gates, state]
timestamp: "2026-12-17T16:28:35.313Z"
---

# Gate-less approve fallback didn't settle the run row

The gate-less approve/reject fallback settles the *item* but never the *run row* — a run can stay `review` in the ledger while its item is `done`. Fixed in 0.15.1 (pre-fix leftover row #22 also patched). Ledger and item state must always settle together in approve paths.
