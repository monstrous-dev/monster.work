---
type: Concept
title: Global spacing system via .page flex rhythm
description: "`.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages normalize automatica"
tags: [design-system, css, spacing]
timestamp: "2026-12-05T13:13:05.729Z"
---

# Global spacing system via .page flex rhythm

`.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages normalize automatically and any future page using `.page` + `.page-head` inherits equal spacing with zero extra CSS.

Rule: new pages must use `.page`/`.page-head` rather than adding their own margins.
