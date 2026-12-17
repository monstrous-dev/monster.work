---
type: Rule
title: Verify Railway/hosted SPA deploys by grepping built chunks
description: "After a frontend release, don't trust the deploy status alone: scan the served dep chunks for content that only exists in the new code (layout chunk carries the"
timestamp: "2026-12-17T07:42:11.097Z"
---

# Verify Railway/hosted SPA deploys by grepping built chunks

After a frontend release, don't trust the deploy status alone: scan the served dep chunks for content that only exists in the new code (layout chunk carries the header/footer, shared chunk the modal, CSS chunk the new header rules). 0.11.0 was confirmed this way across 70 dependency chunks, alongside `/api/version` returning the commit SHA with `dirty: false`, `stale: false` on local prod.

Applies whenever a SvelteKit build is shipped to app.monster.work — a `SUCCESS` build with a stale served bundle is a real failure mode.
