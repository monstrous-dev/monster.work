---
type: Learning
title: Exact-PID server restart fails if $PID is empty across shell calls
description: The local server restart procedure (kill by exact verified PID) silently failed when run in a new shell where `$PID` was empty — the guard kept the old server r
tags: [deploy, local-server]
timestamp: "2026-12-06T13:06:35.961Z"
---

# Exact-PID server restart fails if $PID is empty across shell calls

The local server restart procedure (kill by exact verified PID) silently failed when run in a new shell where `$PID` was empty — the guard kept the old server running instead of erroring loudly. The kill + restart must happen in a single call that resolves the PID itself.

Local serves `schema: 7` on 127.0.0.1:5190; pushes trigger Railway auto-deploy of the hosted SPA at app.monster.work.
