---
type: Rule
title: Before optimizing wall-clock time, verify how much of it is dead waiting
description: Runs that "take an hour" may have finished their work in minutes. Always compare the run's wall clock against the cluster ledger's first/last activity timestamp
tags: [debugging, performance]
timestamp: "2026-12-10T08:54:56.153Z"
---

# Before optimizing wall-clock time, verify how much of it is dead waiting

Runs that "take an hour" may have finished their work in minutes. Always compare the run's wall clock against the cluster ledger's first/last activity timestamps before changing the pipeline or blaming the model.

Evidence: run 35 looked like a 60-minute job but was 3.5 minutes of work; run 36 settled in 10 minutes once the watchdog existed, confirming the stall was the settle path, not throughput.
