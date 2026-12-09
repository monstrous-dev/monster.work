---
type: Entity
title: Entity dedupe pass in chat renderer
description: Renderer pass that collapses `/work/<id>` references (both markdown-link and bare-id-in-parens forms) to a quiet short id when the title was just spoken, preven
tags: [renderer, chat]
timestamp: "2026-12-09T05:17:17.787Z"
---

# Entity dedupe pass in chat renderer

Renderer pass that collapses `/work/<id>` references (both markdown-link and bare-id-in-parens forms) to a quiet short id when the title was just spoken, preventing duplicated titles in message rows. Covered by 4 new regression tests; prefix-matching relaxed from exact match because the conductor shortens titles inside rows.
