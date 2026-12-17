---
type: Learning
title: Engine runs cap at 20 minutes
description: Real dogfood run building a 5-page marketing site hit the engine's 20-minute cap (`timed out after 20 min`) with the site ~90% built on disk — validator didn't finish inside the cap. Retry with files already present should finish faster; long builds now get a bigger rope via the work-types timeout control.
tags: [runs, engine, dogfood, timeout]
resource: app/src/lib/server/work-types.ts
timestamp: "2026-12-10T11:17:53.415Z"
---

# Engine runs cap at 20 minutes

Real dogfood run building a 5-page marketing site hit the engine's 20-minute cap (`timed out after 20 min`) with the site ~90% built on disk — validator didn't finish inside the cap. Retry with files already present should finish faster. That fixed 20-minute cap is gone (2026-12-05): the rope is now per work type — `timeoutMinutes` (5–120) on `/work-types` (defaults 20 default/bugfix, 40 feature, 15 chore) — so a long build gets a bigger rope by turning the dial, not by engine grace.

The rope is also no longer the only settle path (2026-12-10): a cluster that went **silent** mid-run
was settled from its own evidence by the idle watchdog long before the rope expired —
[[idle-watchdog-settles-silent-runs]]. That watchdog is gone too (0.14.0, engine removal): a pi
run that outlives its work type's `timeoutMinutes` has its session aborted and settles failed —
the rope (per-type, on `/work-types`) is again the only ceiling, now enforced in `pirun.ts`.
