---
type: Learning
title: "Safe markdown-lite renderer: placeholder collision gotcha"
description: When implementing inline formatting by swapping spans for placeholders then applying later passes (bold/italic/code), placeholder tokens like `*` can themselves
tags: [rendering, security]
timestamp: "2026-12-03T18:49:00.765Z"
---

# Safe markdown-lite renderer: placeholder collision gotcha

When implementing inline formatting by swapping spans for placeholders then applying later passes (bold/italic/code), placeholder tokens like `*` can themselves match later regexes — e.g. `*` inside inline code got italicized. Use non-colliding placeholder characters.

Pattern that worked: HTML-escape everything first, then build output only from escaped text so `{@html}` is safe.
