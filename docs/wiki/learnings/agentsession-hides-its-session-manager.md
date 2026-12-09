---
type: Learning
title: AgentSession hides its session manager
description: `AgentSession` does not expose its session manager, so code that needs to record files must obtain it from the factory at creation time and return it alongside 
tags: [pi-sdk, sessions]
resource: app/src/lib/server/pi.ts
timestamp: "2026-12-08T23:57:14.173Z"
---

# AgentSession hides its session manager

`AgentSession` does not expose its session manager, so code that needs to record files must obtain it from the factory at creation time and return it alongside the session.
