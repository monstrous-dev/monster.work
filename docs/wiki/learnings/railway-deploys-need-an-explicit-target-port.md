---
type: Learning
title: Railway deploys need an explicit target port on custom domains
description: "After a successful Railway deployment, custom domains 502'd because the router showed "Target port: -". Railways does not infer the listening port from the Dock"
tags: [railway, deploy]
timestamp: "2026-12-03T15:19:30.310Z"
---

# Railway deploys need an explicit target port on custom domains

After a successful Railway deployment, custom domains 502'd because the router showed "Target port: -". Railways does not infer the listening port from the Dockerfile automatically in this setup; you must set each domain's target port explicitly.
