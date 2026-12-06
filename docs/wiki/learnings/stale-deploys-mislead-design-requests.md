---
type: Learning
title: Stale deploys on live site can mislead design requests
description: A user screenshot showed the old two-button CTA page ('Open in browser' + 'Launch the app') while the code already had a single button — the live site was servi
tags: [deploy, railway, frontend]
timestamp: "2026-12-05T11:13:48.927Z"
---

# Stale deploys on live site can mislead design requests

A user screenshot showed the old two-button CTA page ('Open in browser' + 'Launch the app') while the code already had a single button — the live site was serving a stale build. Before acting on screenshot-based style feedback, compare against current code; pushing any commit triggers a Railway redeploy.
