---
type: Learning
title: Pasted screenshots are described via Windows OCR, not vision
description: "This session's model has no image input, so screenshots pasted into an Orca session (e.g. `C:\Users\PTW\AppData\Local\Temp\orca-paste-*.png`) can't be viewed di"
tags: [tooling, orca, ocr]
timestamp: "2026-12-16T08:13:29.024Z"
---

# Pasted screenshots are described via Windows OCR, not vision

This session's model has no image input, so screenshots pasted into an Orca session (e.g. `C:\Users\PTW\AppData\Local\Temp\orca-paste-*.png`) can't be viewed directly. The workable fallback is Windows OCR on the file plus inferring layout from the text order.

Consequence: text content and rough structure are reliably recoverable, but pixel-level details (colours, exact spacing, iconography) are not verified — state that caveat when answering instead of implying visual inspection.
