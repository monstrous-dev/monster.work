---
type: Learning
title: Live deploy verification via chunk name
description: "To verify a Railway deploy without browser access: find the built JS chunk locally for the changed route (local build came from the same commit, so chunk names "
tags: [deploy, verification]
timestamp: "2026-12-08T13:54:59.143Z"
---

# Live deploy verification via chunk name

To verify a Railway deploy without browser access: find the built JS chunk locally for the changed route (local build came from the same commit, so chunk names match), then fetch that exact chunk file on the production domain and grep for a new string (e.g. "Search projects…"). Matching chunk name + new content confirms the deploy is live.
