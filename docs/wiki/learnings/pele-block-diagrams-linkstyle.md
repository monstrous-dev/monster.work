---
type: Learning
title: Pele block diagrams lack linkStyle; edge weights need page CSS
description: Pele's block-diagram (mmd) renderer has no `linkStyle` support, so differentiated edge weights (thick/thin/dashed for typed relationships like *achieved by* / *
tags: [pele, diagrams]
timestamp: "2026-12-15T11:00:29.458Z"
---

# Pele block diagrams lack linkStyle; edge weights need page CSS

Pele's block-diagram (mmd) renderer has no `linkStyle` support, so differentiated edge weights (thick/thin/dashed for typed relationships like *achieved by* / *builds on* / *references*) must be implemented as page CSS keyed on the edge's source id. Consequence: pasting the diagram into the playground loses the weighting — edges render uniform with only inline labels.
