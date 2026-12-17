---
type: Learning
title: Terminal-resume of a live pi session would double-write
description: Opening a terminal `pi --session` resume while a pi run is still live would put two writers on one session file. Terminal must only be enabled for settled pi ru
tags: [sessions, concurrency]
timestamp: "2026-12-17T10:17:25.362Z"
---

# Terminal-resume of a live pi session would double-write

Opening a terminal `pi --session` resume while a pi run is still live would put two writers on one session file. Terminal must only be enabled for settled pi runs; live runs use Chat (which continues from the transcript) instead.
