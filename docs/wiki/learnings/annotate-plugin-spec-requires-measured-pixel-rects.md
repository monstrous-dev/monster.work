---
type: Learning
title: Annotate plugin spec requires measured pixel rects and read-back verification
description: The `annotate` skill (AInotate CLI 0.1.9, monsterlook style) hard-caps at 6 marks per image; above that the mark plan must be played back for user approval befo
tags: [annotate, ainotate, ui-audit]
resource: E:/plugins.monster/annotate/skills/annotate/SKILL.md
timestamp: "2026-12-15T09:23:20.061Z"
---

# Annotate plugin spec requires measured pixel rects and read-back verification

The `annotate` skill (AInotate CLI 0.1.9, monsterlook style) hard-caps at 6 marks per image; above that the mark plan must be played back for user approval before rendering. Element coordinates must be pixel-scanned from the image, never guessed.

Verification by reading the rendered image back is mandatory and caught a real error in practice: a 'DETACHED' mark on the new-item screen misread the layout — the grill card actually sits adjacent to the Spec textarea, so the mark was re-issued as a corrected 3-mark image.
