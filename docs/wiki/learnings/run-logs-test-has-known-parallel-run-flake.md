---
type: Learning
title: Run-logs test has known parallel-run flake
description: "One test intermittently fails under parallel test runs but passes standalone; unrelated to CSS-only diffs. Treat that single failure during `npm run check` as f"
tags: [testing, flake]
timestamp: "2026-12-21T15:46:46.511Z"
---

# Run-logs test has known parallel-run flake

One test intermittently fails under parallel test runs but passes standalone; unrelated to CSS-only diffs. Treat that single failure during `npm run check` as flake rather than a regression.
