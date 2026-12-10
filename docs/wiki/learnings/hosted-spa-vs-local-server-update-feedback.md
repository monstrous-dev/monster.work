---
type: Learning
title: Hosted SPA vs local server need different update feedback
description: On app.monster.work the update has already applied by page load, so the honest signal is 'running old code — reload' plus a GitHub compare link `github.com/mons
tags: [frontend, updater]
timestamp: "2026-12-10T10:20:02.311Z"
---

# Hosted SPA vs local server need different update feedback

On app.monster.work the update has already applied by page load, so the honest signal is 'running old code — reload' plus a GitHub compare link `github.com/monstrous-dev/monster.work/compare/<your-sha>...<server-sha>`. The local server (47190) instead gets an 'Update available' toast with collapsible commit list and Settings → Runtime 'Version & updates' row.
