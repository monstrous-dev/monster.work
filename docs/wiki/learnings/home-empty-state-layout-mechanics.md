---
type: Learning
title: Home empty-state layout mechanics
description: "The home empty state vertically centers the 'What's on your mind?' ask via `margin-block: auto`; removing it lets the element sit directly under the preceding c"
tags: [frontend, home, css]
timestamp: "2026-12-08T14:14:02.679Z"
---

# Home empty-state layout mechanics

The home empty state vertically centers the 'What's on your mind?' ask via `margin-block: auto`; removing it lets the element sit directly under the preceding card at the default 24px spacing. The arm card can be rebuilt as a `.home-greeting`-style card (kicker = project name, big headline, muted copy, action button) by reusing that class's structure, with the card's bottom margin zeroed so the log's flex gap controls spacing.
