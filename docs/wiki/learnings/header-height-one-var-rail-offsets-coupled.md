---
type: Learning
title: Header height is one CSS var, but rail offsets are hand-coupled to it
description: "The app header height is driven by a single custom property in `app/src/app.css`: `--topbar-h` (was 64px, now 32px). Total rendered band is `--topbar-h` plus a "
tags: [css, layout, frontend, app.css]
resource: app/src/app.css
timestamp: "2026-12-16T11:21:53.205Z"
---

# Header height is one CSS var, but rail offsets are hand-coupled to it

The app header height is driven by a single custom property in `app/src/app.css`: `--topbar-h` (was 64px, now 32px). Total rendered band is `--topbar-h` plus a 1px hairline, so the app header measures 33px tall. Changing that value alone is not enough.

The right-sidebar geometry is manually tuned against it. To keep the first rail card aligned with `<main>`'s first content row at y=53, the offsets must sum to match: `.rail-col` padding-top (2) + `.rail-col-bar` height (29) + its margin-bottom (22) = 53. The closed-strip handle padding-top (1) was adjusted similarly.

Gotcha: re-tuning these numbers by arithmetic, not by eye — after editing, confirm `.app-header` height, `<main>` start y, rail toggle y-range, and first rail card top y, and check for horizontal overflow on `/`, `/chief`, `/inbox`.
