---
type: Rule
title: Stop endpoint required to kill runaway pi turns
description: "When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway turn. Evidence: pha"
tags: [pi, chat, safety]
timestamp: "2026-12-03T15:05:32.973Z"
---

# Stop endpoint required to kill runaway pi turns

When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway turn. Evidence: phase-2 worker added a stop endpoint for the pi chat turns.
