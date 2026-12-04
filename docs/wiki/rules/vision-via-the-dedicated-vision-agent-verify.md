---
type: Rule
title: Vision via the dedicated vision agent; verify after worker stream death
description: "For vision/pixel-judging needs, use the vision agent at `C:\Users\PTW\.pi\agent\agents\vision-agent.md` (its model `zai/glm-5.3-flash` saw a transient "does not"
tags: [testing, vision, workers]
timestamp: "2026-12-04T04:12:31.957Z"
---

# Vision via the dedicated vision agent; verify after worker stream death

For vision/pixel-judging needs, use the vision agent at `C:\Users\PTW\.pi\agent\agents\vision-agent.md` (its model `zai/glm-5.3-flash` saw a transient "does not support images" routing failure — retry before falling back to direct image viewing). Gauntlet critic loops require a *separate* harsh judge seeing real pixels, not the lead agent self-scoring.

When a worker's stream dies at the end of a long run, don't assume failure: verify what actually landed on disk and live (commit, deploy, HTTP 200s). The Midday restyle worker died at 62 min/152 turns while only *writing its report* — the deploy had succeeded (commit `da3f3b4`, 13 components, Geist self-hosted via fontsource).
