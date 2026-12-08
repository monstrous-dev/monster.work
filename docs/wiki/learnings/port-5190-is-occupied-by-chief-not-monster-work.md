---
type: Learning
title: Port 5190 is occupied by Chief, not monster.work
description: "On this machine, port 5190 is held by Chief (`E:\plugins.monster\chief\bin\serve.mjs`). That is why `127.0.0.1:5190/settings` shows "Settings · Chief" and why a"
tags: [ports, chief, debugging]
timestamp: "2026-12-08T10:52:50.794Z"
---

# Port 5190 is occupied by Chief, not monster.work

On this machine, port 5190 is held by Chief (`E:\plugins.monster\chief\bin\serve.mjs`). That is why `127.0.0.1:5190/settings` shows "Settings · Chief" and why app.monster.work could not connect to the local monster.work server.

When a localhost page shows the wrong app, check which process owns the port before debugging monster.work itself.
