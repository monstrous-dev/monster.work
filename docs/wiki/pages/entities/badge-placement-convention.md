---
type: Entity
title: Badge placement convention
description: "Project convention: step-mark badges pin to top-right corners (`badge: "tr"`), falling back to the planner's least-covering free spot. Strict tr→br→label-edge o"
tags: [spec, placement]
timestamp: "2026-12-06T10:06:40.705Z"
---

# Badge placement convention

Project convention: step-mark badges pin to top-right corners (`badge: "tr"`), falling back to the planner's least-covering free spot. Strict tr→br→label-edge ordering would require patching AInotate's `place_badge` (candidate: wrap into monsterlook).
