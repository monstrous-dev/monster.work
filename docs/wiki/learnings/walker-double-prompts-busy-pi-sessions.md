---
type: Learning
title: Walker double-prompts busy pi sessions on feature graphs
description: "Bug TODO-28d8b52c: the generic graph walker sends a second prompt to a pi session that is already processing, killing runs (run #13 died of this). Blocking retr"
tags: [walker, pi, bug]
timestamp: "2026-12-17T11:43:43.813Z"
---

# Walker double-prompts busy pi sessions on feature graphs

Bug TODO-28d8b52c: the generic graph walker sends a second prompt to a pi session that is already processing, killing runs (run #13 died of this). Blocking retries of user items until fixed in 0.13.2.
