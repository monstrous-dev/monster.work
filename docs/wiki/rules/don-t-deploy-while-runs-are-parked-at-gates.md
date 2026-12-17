---
type: Rule
title: Don't deploy while runs are parked at gates
description: "Until a parked-gate resume feature exists, avoid deploying/restarting the server when a walk is waiting at an approval gate — evidence: a deploy during a parked"
tags: [deployment, gates]
timestamp: "2026-12-17T15:12:23.246Z"
---

# Don't deploy while runs are parked at gates

Until a parked-gate resume feature exists, avoid deploying/restarting the server when a walk is waiting at an approval gate — evidence: a deploy during a parked run settles it as `interrupted` even though the work is fine.
