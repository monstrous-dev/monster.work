---
type: Rule
title: Node adapter last
description: When running multiple adapter builds, always run the **node adapter build last**, then restart the local server by PID only, so the served `app/build/` matches 
tags: [build, rule]
timestamp: "2026-12-04T13:19:29.905Z"
---

# Node adapter last

When running multiple adapter builds, always run the **node adapter build last**, then restart the local server by PID only, so the served `app/build/` matches the node adapter.
