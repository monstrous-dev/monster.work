---
type: Learning
title: "AInotate targeting gotchas: 0-based nth, substring rects, label placement"
description: Targets with `nth` are 0-based. Text targets match substrings, which can resolve to a small text span's rect instead of the full element — probe ambiguity listi
tags: [ainotate, annotation]
timestamp: "2026-12-06T09:47:13.896Z"
---

# AInotate targeting gotchas: 0-based nth, substring rects, label placement

Targets with `nth` are 0-based. Text targets match substrings, which can resolve to a small text span's rect instead of the full element — probe ambiguity listings to get exact classes/rows first. Label placement is finicky: engine-placed labels with leader arrows often beat manual `label_at`/`arrow:false`; long leader arrows cross content when top margins are generous, and pinned label chips can cover neighboring text.
