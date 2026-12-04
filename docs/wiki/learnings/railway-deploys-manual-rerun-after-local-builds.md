---
type: Learning
title: Railway deploys must be manually re-run after local builds land
description: app.monster.work was serving a pre-restyle build because the Railway deploy was never re-run after the Midday restyle — committing does not deploy. Deploy with 
tags: [deploy, railway]
timestamp: "2026-12-04T13:19:29.927Z"
---

# Railway deploys must be manually re-run after local builds land

app.monster.work was serving a pre-restyle build because the Railway deploy was never re-run after the Midday restyle — committing does not deploy. Deploy with `railway up app -s app -d --path-as-root` and verify the domain serves the new bundle; when probing a deployment, make sure the probe checks the current entry chunk, not a stale one (a wrong probe made a successful deploy look stuck for ~7 min).
