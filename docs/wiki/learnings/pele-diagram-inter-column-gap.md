---
type: Learning
title: Pele diagram inter-column gap is a page-only constant, not in the .mmd source
description: The Pele block diagram page keeps the `.mmd` source at `columns 3` so pasting it into pele.run reproduces the original tight layout; all spacing tuning lives in
timestamp: "2026-12-15T11:29:30.675Z"
---

# Pele diagram inter-column gap is a page-only constant, not in the .mmd source

The Pele block diagram page keeps the `.mmd` source at `columns 3` so pasting it into pele.run reproduces the original tight layout; all spacing tuning lives in the page itself as `GAP_EXTRA` (gap = 12 + GAP_EXTRA). Setting `GAP_EXTRA = 60` widened the inter-column gap from 12 px to 72 px and the diagram from 1017 px to 1137 px.

Implication: visual tuning of the diagram is a single-constant edit in the page and never changes the Mermaid source, so the two representations stay in sync.
