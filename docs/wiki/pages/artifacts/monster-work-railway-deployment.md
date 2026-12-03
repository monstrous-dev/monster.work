---
type: Artifact
title: monster.work Railway deployment
description: "Project 430e0d67 on Railway with two services: `site` (https://monster.work — doorway) and `app` (https://app.monster.work — app SPA). Both multi-stage Docker b"
tags: [railway, deploy, monster.work]
timestamp: "2026-12-03T15:19:30.336Z"
---

# monster.work Railway deployment

Project 430e0d67 on Railway with two services: `site` (https://monster.work — doorway) and `app` (https://app.monster.work — app SPA). Both multi-stage Docker builds serving nginx on port 80, domains verified, TLS certs valid, `/healthz` returning 200 on both. Deployed via `railway up` directly (no GitHub integration).
