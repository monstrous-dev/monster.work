---
type: Entity
title: Graph interpreter work-type graphs (0.13.0)
description: "Generic graph interpreter powers `/work-types` graphs: verdict routing, parallel reviewers (review-acceptance / review-code), capped repair loops with force-adv"
tags: [graph, runner, 0.13.0]
timestamp: "2026-12-17T10:43:10.452Z"
---

# Graph interpreter work-type graphs (0.13.0)

Generic graph interpreter powers `/work-types` graphs: verdict routing, parallel reviewers (review-acceptance / review-code), capped repair loops with force-advance, approval pause/resume, and script nodes. Feature, bug-fix, and chore types all run on it; custom graphs authored at /work-types execute automatically. Per-node receipts expose each head's transcript; live tail shows one-line-per-event walk with node prefixes (e.g. `[build]`).
