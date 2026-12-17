---
type: Learning
title: Viewport-fill vs document scroll is opted in via .fills-viewport
description: "The `height: 100vh` media rule in the layout no longer applies globally — it targets the `.fills-viewport` class instead. The three workspace routes (`/`, `/chi"
resource: app/src/routes/+layout.svelte
timestamp: "2026-12-16T12:07:34.847Z"
---

# Viewport-fill vs document scroll is opted in via .fills-viewport

The `height: 100vh` media rule in the layout no longer applies globally — it targets the `.fills-viewport` class instead. The three workspace routes (`/`, `/chief`, `/inbox`) carry that class to keep their viewport-fill behaviour, while long document pages like Settings scroll normally and the rail stays sticky.

Small rail CSS helpers were introduced for the cards that moved in: `.rail .ui-card-content` (flex column, 8px gap), `.rail-filter` (stacked filter chips), `.rail-sfe` (S/F/E count list), vertical `.rail .settings-tabs`, and `.rail-links`.
