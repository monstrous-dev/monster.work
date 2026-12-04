---
type: Rule
title: Design-loop briefs carry pixel targets, and the builder proves them with a DOM measurement
description: When briefing a builder in a design gauntlet, every spacing/hierarchy fix carries **measured numbers** (before → target), not adjectives.
tags: [design, gauntlet, method, gestalt]
timestamp: "2026-12-04T11:02:50.375Z"
---

# Design-loop briefs carry pixel targets, and the builder proves them with a DOM measurement

When briefing a builder in a design gauntlet, every spacing/hierarchy fix carries **measured numbers** (before → target), not adjectives.

**When it applies:** any round that fixes rhythm, scale, padding, or hierarchy.

**Why:** Round 1 of the monster.work Gestalt loop said "tighten the transcript" and "stop bordering what whitespace groups". The builder did exactly that and the critic returned **PARTIAL / NOT FIXED** on the owner's two notes. The DOM then measured the real causes: every block in the transcript separated by exactly 8px (a heading as far from its list as rows from each other), turn gap 6px < in-turn gap 8px (proximity lying about belonging), and two type scales in one shell (main 14px/66px rows vs rail 13px/26px). Round 2's brief carried targets — gap-above 20 / gap-below 6, turn gap ≥ 20, one 13px scale, rows ≈ 50px, first row ≤ 170px, H1 18px — and demanded a before/after measurement table as proof.

**Method:** `getComputedStyle` + `getBoundingClientRect` via `page.evaluate` on the live build; measure gaps between consecutive siblings (`top - previousBottom`), not margins. Verify before/after with the same script; critics and owners see proportions at their zoom, the DOM sees truth.
