---
type: Learning
title: app.css corruption silently disables Geist
description: "The known recurring byte-corruption in `app.css` (header + first @font-face) had a hidden consequence: the broken @font-face meant Geist never loaded at all — e"
tags: [app.css, fonts]
resource: app/src/app.css
timestamp: "2026-12-15T12:10:19.942Z"
---

# app.css corruption silently disables Geist

The known recurring byte-corruption in `app.css` (header + first @font-face) had a hidden consequence: the broken @font-face meant Geist never loaded at all — every chat surface was rendering the system fallback. Repairing the corruption restored the intended font stack, not just file hygiene. The file is repaired as of 2026-12-10 (see learnings/app-css-byte-corruption-git-recovery); the lesson stands for the next recurrence. Re-verified 2026-12-15: all five `@font-face` blocks still parse clean after the 0.7.1–0.7.3 layout rounds, and again after the 0.9.4–0.9.6 rounds (GUI audit, chip wrap, chief gutter) — Geist still loads.

When inspecting corruption, check which runtime behavior it's masking, not just the byte damage.
