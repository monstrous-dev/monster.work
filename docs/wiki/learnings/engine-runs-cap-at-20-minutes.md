---
type: Learning
title: Engine runs cap at 20 minutes
description: Real dogfood run building a 5-page marketing site hit the engine's 20-minute cap (`timed out after 20 min`) with the site ~90% built on disk — validator didn't finish inside the cap. Retry with files already present should finish faster; long builds now get a bigger rope via the work-types timeout control.
tags: [runs, engine, dogfood]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-06T09:07:47.824Z"
---

# Engine runs cap at 20 minutes

Real dogfood run building a 5-page marketing site hit the engine's 20-minute cap (`timed out after 20 min`) with the site ~90% built on disk — validator didn't finish inside the cap. Retry with files already present should finish faster. That fixed 20-minute cap is gone (2026-12-05): the rope is now per work type — `timeoutMinutes` (5–120) on `/work-types` (defaults 20 default/bugfix, 40 feature, 15 chore) — so a long build gets a bigger rope by turning the dial, not by engine grace.
