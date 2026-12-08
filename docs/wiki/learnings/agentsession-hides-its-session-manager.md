---
type: Learning
title: AgentSession hides its session manager
description: `AgentSession` does not expose its session manager, so code that needs to record files must obtain it from the factory at creation time and return it alongside 
tags: [pi-sdk, sessions]
timestamp: "2026-12-08T12:31:32.811Z"
---

# AgentSession hides its session manager

`AgentSession` does not expose its session manager, so code that needs to record files must obtain it from the factory at creation time and return it alongside the session.
