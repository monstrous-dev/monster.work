---
type: Learning
title: GoDaddy parking auto-restores the apex A record
description: When preparing the monster.work apex for Railway, clearing the parked `A @` record wasn't enough — GoDaddy automatically restored its parking `A @` record. The 
tags: [godaddy, dns]
timestamp: "2026-12-03T15:19:30.321Z"
---

# GoDaddy parking auto-restores the apex A record

When preparing the monster.work apex for Railway, clearing the parked `A @` record wasn't enough — GoDaddy automatically restored its parking `A @` record. The parked record must be replaced (via CNAME flattening to `A @ → 153.52.255.127`) in the same operation, not just deleted.
