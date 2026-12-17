---
type: Learning
title: Parked gates do not survive server restarts
description: If a run is sitting at an approval gate when the server restarts (e.g. a Railway deploy), the walk settles as `interrupted`. The walk state itself is persisted 
tags: [gates, runs, deployment]
timestamp: "2026-12-17T15:12:23.198Z"
---

# Parked gates do not survive server restarts

If a run is sitting at an approval gate when the server restarts (e.g. a Railway deploy), the walk settles as `interrupted`. The walk state itself is persisted in the receipt, so a *resume parked walk* feature is buildable but currently only filed, not implemented.
