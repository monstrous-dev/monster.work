---
type: Learning
title: Topbar height is coupled to rail geometry
description: "`--topbar-h` (now 40px, header band 41px) is not a free knob: the rail toggle is centred in the header band and the first rail card is expected to land on main'"
timestamp: "2026-12-17T07:42:11.001Z"
---

# Topbar height is coupled to rail geometry

`--topbar-h` (now 40px, header band 41px) is not a free knob: the rail toggle is centred in the header band and the first rail card is expected to land on main's first content row (y=61). Resizing the header requires retuning the rail spacing manually or the rail cards drift out of alignment with the main column.

Evidence: raising the topbar 32 → 40px in 0.11.0 required explicit rail geometry changes to keep the first rail card at y=61.
