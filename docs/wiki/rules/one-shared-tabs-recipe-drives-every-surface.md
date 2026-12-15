---
type: Rule
title: One shared Tabs recipe drives every surface
description: The shared `Tabs` recipe is the bits-ui/shadcn **segmented** pattern (2026-12-10): one muted container owns the background, the active tab lifts onto the page background with a soft shadow. Inbox tabs, Settings tabs, and the New-item tab bar all consume the same component — never create a page-local tab strip; restyle the shared recipe instead so all surfaces stay identical.
tags: [frontend, design, tabs]
timestamp: "2026-12-11T10:55:22.504Z"
---

# One shared Tabs recipe drives every surface

The shared `Tabs` recipe is the **segmented** pattern (bits-ui/shadcn, 2026-12-10): one muted
container owns the background, the active tab lifts onto the page background with a soft shadow
(`.ui-tab` in `app.css` — 30px, transparent, `background`+`box-shadow` on `.ui-tab-active`).
Inbox tabs, Settings tabs, and the New-item tab bar all consume the same component — never
create a page-local tab strip; restyle the shared recipe instead so all surfaces stay identical.
Status filters are NOT tabs — the runs ledger's `.run-chip` pills keep the old chip recipe
([[chips-are-filters-tabs-are-navigation]]).
