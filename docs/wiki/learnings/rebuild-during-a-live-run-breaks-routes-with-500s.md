---
type: Learning
title: Rebuild during a live run breaks routes with 500s
description: Building while a pi run is live in the server process causes Vite's on-disk manifest to reference newly-hashed chunks that the still-running server doesn't know
tags: [builds, runs, vite]
timestamp: "2026-12-17T12:50:15.552Z"
---

# Rebuild during a live run breaks routes with 500s

Building while a pi run is live in the server process causes Vite's on-disk manifest to reference newly-hashed chunks that the still-running server doesn't know, so any route importing an affected chunk 500s on first touch (repeatedly: stop route, chat). Preflight/CORS errors in the browser console were the visible symptom.
