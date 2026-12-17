---
type: Learning
title: "Independent validation: orchestrate inside pi, not around a subprocess CLI"
description: "Atomic's design — moving orchestration into a pi-shaped runtime instead of wrapping an external CLI and scraping stdout — independently confirms the run #9/#10 "
tags: [architecture, zeroshot, pi]
timestamp: "2026-12-17T08:49:36.241Z"
---

# Independent validation: orchestrate inside pi, not around a subprocess CLI

Atomic's design — moving orchestration into a pi-shaped runtime instead of wrapping an external CLI and scraping stdout — independently confirms the run #9/#10 post-mortem diagnosis: the failure mode is driving work through an outside CLI whose only signals are stdout chunks and a post-mortem receipt. monster.work already embeds pi (chief, item chats, workbench) with transcripts/resume working; zeroshot is the only surface lacking them. Decision: don't switch engines to escape the stall bug (the stdout-only watchdog follows any backend); fix the rope + live tail first, then pilot Atomic on one `chore` item.
