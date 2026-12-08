---
type: Learning
title: zeroshot clusters take no stdin — no mid-run steering
description: Zeroshot runs are spawned children with stdin ignored; there is no way to inject messages into a live cluster run. The engine's only steering hooks are `zerosho
tags: [zeroshot, engine]
timestamp: "2026-12-08T12:01:05.905Z"
---

# zeroshot clusters take no stdin — no mid-run steering

Zeroshot runs are spawned children with stdin ignored; there is no way to inject messages into a live cluster run. The engine's only steering hooks are `zeroshot attach` and `resume <id> [prompt]`. This constraint shapes managed-mode UX: live user input must queue as steering notes, and outcomes surface as cards with Adjust & rerun / Resume with note / Approve.
