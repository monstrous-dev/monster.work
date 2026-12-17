---
type: Rule
title: "Deploy order: stop → build → start"
description: "Never build under a live server — a previous build-under-live-server corrupted state. For 0.11.2 shipped in safe order: stop, build, start, then verify prefligh"
tags: [deploy, ops]
timestamp: "2026-12-17T08:41:35.998Z"
---

# Deploy order: stop → build → start

Never build under a live server — a previous build-under-live-server corrupted state. For 0.11.2 shipped in safe order: stop, build, start, then verify preflight. Applies to any local production-build deploy of this app.
