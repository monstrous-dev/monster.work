---
type: Rule
title: "Shipped" means verifying all three doors
description: "When asked whether a release shipped, confirm three surfaces rather than just the push: (1) `origin/main` contains the feature + wiki-sync commits, (2) the Rail"
tags: [release, deploy, verification]
timestamp: "2026-12-15T12:59:23.913Z"
---

# "Shipped" means verifying all three doors

When asked whether a release shipped, confirm three surfaces rather than just the push: (1) `origin/main` contains the feature + wiki-sync commits, (2) the Railway deployment is `SUCCESS` and `https://app.monster.work/tools` returns 200 with the new code present in the served bundle, (3) the local server on port 47190 was restarted and `/healthz` reports the expected schema version (schema 12 for 0.8.0).

Evidence: the 0.8.0 closeout checked `c7443fe` + `1b293b2`, Railway deployment `336bda42`, and local `{"status":"ok","schema":12}`.
