---
type: Learning
title: Ideate tab card styling conventions
description: "The Ideate tab was the one surface that broke the app's card conventions: it stretched edge-to-edge instead of using the form column's 640px max-width, lacked a"
tags: [frontend, css, design-consistency]
timestamp: "2026-12-08T14:58:45.827Z"
---

# Ideate tab card styling conventions

The Ideate tab was the one surface that broke the app's card conventions: it stretched edge-to-edge instead of using the form column's 640px max-width, lacked a kicker heading, and had zero gap between the textarea and action row. Fixed in commit `730fc74` by applying `max-width: 640px`, 16px grid gap before the action row, and an 'IDEATE' kicker.
