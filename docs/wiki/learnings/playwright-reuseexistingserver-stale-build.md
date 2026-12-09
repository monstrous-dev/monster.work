---
type: Learning
title: Playwright reuseExistingServer serves a stale build — rebuild + kill port before visual audits
description: "**Discovery (2026-12-08 gauntlet):** `app/playwright.config.ts` uses `reuseExistingServer: !process.env.CI` with `webServer.command: 'node build/index.js'` on p"
tags: [e2e, playwright, gauntlet, stale-build, critics]
timestamp: "2026-12-08T18:18:40.070Z"
---

# Playwright reuseExistingServer serves a stale build — rebuild + kill port before visual audits

**Discovery (2026-12-08 gauntlet):** `app/playwright.config.ts` uses `reuseExistingServer: !process.env.CI` with `webServer.command: 'node build/index.js'` on port 47290. If a stale server (or stale `build/`) is present, e2e captures and visual audits silently score the OLD build — three critic rounds scored fixes that were never in their frames.

**Rule:** before any visual capture or audit: `npm run build`, then kill any listener on 47290 by exact PID (`netstat -ano | findstr :47290`), then run the capture. Never trust `reuseExistingServer` to pick up source edits — it serves the last build, not the source.

**Second lesson:** telling a critic which fixes to "verify" creates confirmation bias — the round-2 critics dutifully "verified" fixes that were not in the frames. Score what is SEEN in the screenshot, not what the prompt claims; verify the build is fresh BEFORE fanning out critics.
