---
type: Learning
title: Old local server must be killed by exact PID tree before relaunch
description: The local server persists across restarts; identify the old process (e.g. PID running `node app\scripts\start.mjs`) and kill that exact tree before relaunching 
tags: [devops, windows]
timestamp: "2026-12-06T11:20:18.348Z"
---

# Old local server must be killed by exact PID tree before relaunch

The local server persists across restarts; identify the old process (e.g. PID running `node app\scripts\start.mjs`) and kill that exact tree before relaunching detached with the new build, otherwise the stale build keeps serving and endpoints like GET /api/work-types/[slug] still 405.
