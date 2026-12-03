---
type: Decision
title: Chief parity is the bar for monster.work; 'thin manager' reinterpreted
description: ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core features. It actually me
tags: [adr, scope, monster-work, chief-parity]
timestamp: "2026-12-03T19:05:27.554Z"
---

# Chief parity is the bar for monster.work; 'thin manager' reinterpreted

ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core features. It actually meant only: no versioned graph machinery (zeroshot profiles replace that).

The inbox (7 tabs), feed, background processor (auto-classify, auto-confirm, one-run-at-a-time), grilling in intake, approval gate, run ledger with verdicts/recap, presence/search/harness status, and auto-start + launcher registration are all in scope. Current state is ~25% of chief; remaining work tracked as a nine-item chief parity board, delivered in order with the standard gates (tests, types, both builds, deploy after each).
