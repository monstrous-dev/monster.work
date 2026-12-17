---
type: Learning
title: Build-under-live-server is the recurring corruption class
description: When any process runs a build while the server is live, Vite renames hashed chunks; the running server still holds the old manifest, so lazy imports 500 and fro
tags: [build, vite, deployment, race-condition]
timestamp: "2026-12-17T11:16:08.007Z"
---

# Build-under-live-server is the recurring corruption class

When any process runs a build while the server is live, Vite renames hashed chunks; the running server still holds the old manifest, so lazy imports 500 and frontend features (e.g. session open buttons) appear 'dead' when the session data is actually fine. Diagnosis: compare build/ mtime vs server boot time, then hit endpoints directly to confirm 500s.

Fix is always: finish work, restart/redeploy, then verify. Any worker that builds (e.g. model-feature verification build at 11:59 racing the 11:30 server) violates the no-build constraint and must be stopped.
