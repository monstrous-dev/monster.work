---
type: Learning
title: Reopen modal for runs orphaned at shutdown
description: "Closing the app while a cluster runs triggers a one-time prompt on next boot: Stop all / per-run Stop / Keep them running. It wraps the same graceful `zeroshot "
tags: [lifecycle]
timestamp: "2026-12-10T11:00:10.934Z"
---

# Reopen modal for runs orphaned at shutdown

Closing the app while a cluster runs triggers a one-time prompt on next boot: Stop all / per-run Stop / Keep them running. It wraps the same graceful `zeroshot stop` path the Chief uses.
