---
type: Learning
title: pele `columns N` gap is one full grid column wide
description: In pele, a `columns 5` layout gives each inter-column gap the width of a full grid column, so the gap scales with the render width (~330 px at 1692 px). That ma
timestamp: "2026-12-15T11:23:38.838Z"
---

# pele `columns N` gap is one full grid column wide

In pele, a `columns 5` layout gives each inter-column gap the width of a full grid column, so the gap scales with the render width (~330 px at 1692 px). That makes it unusable for tight three-column diagrams.

Workaround used on the recap page: stop relying on the single-source grid and compose three separate pele renders side by side with a fixed 112 px gap (1121 px total), then draw the cross-column wires (surface → feature → entity) in an overlay layer. Entity→entity references stay inside the right column. If the composed look is kept, the alternative is baking the gap into the source as the closest value pele's block grid allows.
