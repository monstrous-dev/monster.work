---
type: Learning
title: Restarting the prod server kills live runs — and labels them honestly
description: "Runs 33/34 died from a deploy restart and recorded an 'interrupted by a restart' failure instead of vanishing silently — honest failure reporting that surfaced the self-inflicted kill."
tags: [ops, deploy, runs]
timestamp: "2026-12-10T07:44:11.560Z"
---

# Restarting the prod server kills live runs — and labels them honestly

Runs 33/34 died from a deploy restart and recorded "interrupted by a restart" instead of vanishing silently. That honest failure reporting is correct behavior and is what surfaced the self-inflicted kill.

Practical consequence: don't restart prod while runs are live, and treat "interrupted by a restart" in a trace as an operator action, not a cluster bug.
