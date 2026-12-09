---
type: Learning
title: Reaped job outputs lose full bodies, only tails persist
description: Once background jobs are reaped, their full outputs are no longer retrievable — only the trailing tail survives. Any critique or build output that matters must 
tags: [jobs, ops]
timestamp: "2026-12-08T16:50:28.684Z"
---

# Reaped job outputs lose full bodies, only tails persist

Once background jobs are reaped, their full outputs are no longer retrievable — only the trailing tail survives. Any critique or build output that matters must be collected before the job is reaped, or it must be re-delegated.
