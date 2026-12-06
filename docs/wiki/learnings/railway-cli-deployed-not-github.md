---
type: Learning
title: Railway services were CLI-deployed, not GitHub-connected
description: The Railway services were deployed via CLI (`railway up`) rather than connected to the GitHub repo, so pushes to GitHub never triggered deploys — the live site 
tags: [railway, deploy, ci]
timestamp: "2026-12-05T11:32:52.802Z"
---

# Railway services were CLI-deployed, not GitHub-connected

The Railway services were deployed via CLI (`railway up`) rather than connected to the GitHub repo, so pushes to GitHub never triggered deploys — the live site served a stale build from ~16:09 the previous day even though services showed 'Online'. Fix: connect services to the GitHub repo via the Railway dashboard (browser automation), since the CLI doesn't support wiring repo integrations. Rule of thumb: if Railway shows Online but the site is stale, check whether auto-deploy from GitHub is actually configured before debugging app code.
