---
type: Learning
title: Conductor writes bare ids in parens, not markdown links
description: The conductor emits work references as `**Title** (/work/<id>)` — a bare id in parentheses, not a markdown link. The renderer's bare-reference pass resolves thi
tags: [renderer, entity-dedupe]
timestamp: "2026-12-09T05:17:17.645Z"
---

# Conductor writes bare ids in parens, not markdown links

The conductor emits work references as `**Title** (/work/<id>)` — a bare id in parentheses, not a markdown link. The renderer's bare-reference pass resolves this to the full title, which duplicated titles whenever the title was already spoken in the same row.

Fix pattern: any entity-collapse pass must accept the "named just before" context and collapse to a quiet short id (e.g. `05b2e31e`) instead of re-expanding. Applies to both link-text and bare-id forms — a fix for one pass alone won't stop the other from re-introducing duplication.
