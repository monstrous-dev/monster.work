---
type: Decision
title: Zeroshot engine removal in 0.14.0
description: "Zeroshot engine is being fully removed: `zeroshot.ts`, `profiles/`, and the watchdog are deleted, engine select UI removed, pi becomes the only engine. Shared h"
tags: [architecture, zeroshot, engine]
timestamp: "2026-12-17T11:46:02.423Z"
---

# Zeroshot engine removal in 0.14.0

Zeroshot engine is being fully removed: `zeroshot.ts`, `profiles/`, and the watchdog are deleted, engine select UI removed, pi becomes the only engine. Shared helpers are extracted first; legacy-run rendering is kept for old data.
