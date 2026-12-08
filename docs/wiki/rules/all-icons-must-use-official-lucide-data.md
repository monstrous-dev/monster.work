---
type: Rule
title: All icons must use official Lucide data
description: As of the 2025 icon sweep (commit 22146fc), every icon in monster.work is exact official Lucide path data — inline SVGs were replaced against lucide-static 0.54
tags: [icons, convention]
timestamp: "2026-12-08T19:28:44.749Z"
---

# All icons must use official Lucide data

As of the 2025 icon sweep (commit 22146fc), every icon in monster.work is exact official Lucide path data — inline SVGs were replaced against lucide-static 0.544, and `Icon.svelte` already carries @lucide/svelte data. New icons must come from Lucide, never hand-drawn; the only exception is the brand "M" logo mark (a logo, not an icon).
