---
type: Rule
title: Dashboard rail rows must mirror .home-top geometry
description: In the dashboard, secondary rows (close/open toggle buttons, board card) must always align with the primary row they sit beside (Managed/Direct switch, greeting
tags: [frontend, design, dashboard]
timestamp: "2026-12-08T22:22:08.912Z"
---

# Dashboard rail rows must mirror .home-top geometry

In the dashboard, secondary rows (close/open toggle buttons, board card) must always align with the primary row they sit beside (Managed/Direct switch, greeting card). The convention that landed: the rail's content row reuses the same geometry as `.home-top` — identical heights and a 1px step, toggle bar 38px (the switch's actual height) so the toggle reads 39 == switch 39 and board card 59 == greeting card 59. No borders on the toggle buttons; handle centered in the closed strip. When adding any element adjacent to an existing card/switch, copy its measured height instead of eyeballing.
