---
type: Learning
title: app.css corruption silently disables Geist
description: "The known recurring byte-corruption in `app.css` (header + first @font-face) had a hidden consequence: the broken @font-face meant Geist never loaded at all — e"
tags: [app.css, fonts]
timestamp: "2026-12-09T05:17:17.684Z"
---

# app.css corruption silently disables Geist

The known recurring byte-corruption in `app.css` (header + first @font-face) had a hidden consequence: the broken @font-face meant Geist never loaded at all — every chat surface was rendering the system fallback. Repairing the corruption restored the intended font stack, not just file hygiene.

When inspecting corruption, check which runtime behavior it's masking, not just the byte damage.
