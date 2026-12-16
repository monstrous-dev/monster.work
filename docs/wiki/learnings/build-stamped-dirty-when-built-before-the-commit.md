---
type: Learning
title: Build stamped "dirty" when built before the commit
description: The local prod build records the commit at build time; building before committing stamps it `dirty`, so `/api/version` reports the previous commit and looks sta
tags: [build, deploy, gotcha]
resource: app/src/lib/server/updates.ts
timestamp: "2026-12-15T16:27:03.953Z"
---

# Build stamped "dirty" when built before the commit

The local prod build records the commit at build time; building before committing stamps it `dirty`, so `/api/version` reports the previous commit and looks stale even though the new code shipped.

Rebuild after committing to get a clean stamp? The served SPA then matches the recorded commit.
