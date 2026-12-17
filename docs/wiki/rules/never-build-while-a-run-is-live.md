---
type: Rule
title: Never build while a run is live
description: Do not run `vite build` (including via gate scripts that trigger builds) while a pi run is active in the booted server — it invalidates hashed chunk names and 5
tags: [convention, builds]
timestamp: "2026-12-17T12:50:15.691Z"
---

# Never build while a run is live

Do not run `vite build` (including via gate scripts that trigger builds) while a pi run is active in the booted server — it invalidates hashed chunk names and 500s routes until clean restart. Evidence: three identical incidents, including a worker's final build at 13:36 overlapping run #15. Wait for the run to settle (approval gate or completion) before rebuilding/restarting.
