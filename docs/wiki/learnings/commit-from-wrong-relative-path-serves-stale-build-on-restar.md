---
type: Learning
title: Commit from wrong relative path serves stale build on restart
description: "A restart after committing from a wrong relative path (from `app/`) failed silently and the local prod server kept serving the old build. Verify the commit actu"
tags: [build, deploy, gotcha]
timestamp: "2026-12-21T15:53:23.222Z"
---

# Commit from wrong relative path serves stale build on restart

A restart after committing from a wrong relative path (from `app/`) failed silently and the local prod server kept serving the old build. Verify the commit actually landed and the healthz 200 + live bundle (e.g. hashed CSS filename like `0.c_BR9GfC.css` in the Railway bundle) before claiming a CSS fix is shipped.
