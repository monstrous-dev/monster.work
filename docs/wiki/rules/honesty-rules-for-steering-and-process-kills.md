---
type: Rule
title: Honesty rules for steering and process kills
description: Steering during a live managed run must always say "applies at the next run" — never "sent to the running agents". Only pids recorded in the database may ever b
tags: [honesty, steering, convention]
timestamp: "2026-12-08T12:09:30.301Z"
---

# Honesty rules for steering and process kills

Steering during a live managed run must always say "applies at the next run" — never "sent to the running agents". Only pids recorded in the database may ever be killed. Managed mode and its gates stay untouched by direct-mode work.
