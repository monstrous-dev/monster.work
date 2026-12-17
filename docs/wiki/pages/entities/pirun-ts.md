---
type: Entity
title: pirun.ts
description: "Server-side runner that starts a work-type run as a real pi session in the target project: reuses the composed spec from zeroshot, persists natively as a pi ses"
tags: [runner, pi]
timestamp: "2026-12-17T09:02:59.457Z"
---

# pirun.ts

Server-side runner that starts a work-type run as a real pi session in the target project: reuses the composed spec from zeroshot, persists natively as a pi session, bridges session events into the existing run-log SSE. Supports chat-fork and terminal-resume via the pi session file.
