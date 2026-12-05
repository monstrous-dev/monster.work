---
type: Learning
title: Stale SSR servers replay old builds
description: A leftover dev server from an earlier aborted run keeps serving its old build/SSR, making fresh fixes appear missing. Before visual verification or handing the 
tags: [servers, debugging]
timestamp: "2026-12-05T12:43:44.798Z"
---

# Stale SSR servers replay old builds

A leftover dev server from an earlier aborted run keeps serving its old build/SSR, making fresh fixes appear missing. Before visual verification or handing the server back to the user, kill the old process by verified PID and restart so it picks up the current build.
