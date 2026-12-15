---
type: Learning
title: Rail-audit probe pattern and the three horizontal-overflow gotchas
description: "Auditing "the rail never changes shape" across the whole app: boot the built server (`PORT=47290 HOST=127.0.0.1 MONSTER_LOCAL_UI=1 MONSTER_NO_PROCESSOR=1 MONSTE"
tags: [frontend, css, audit, responsive, rail]
timestamp: "2026-12-15T10:55:20.839Z"
---

# Rail-audit probe pattern and the three horizontal-overflow gotchas

Auditing "the rail never changes shape" across the whole app: boot the built server (`PORT=47290 HOST=127.0.0.1 MONSTER_LOCAL_UI=1 MONSTER_NO_PROCESSOR=1 MONSTER_NO_DEMO=1 MONSTER_WORK_HOME=e2e/.ledger node build/index.js`), then playwright-loop every route × viewport measuring `.rail-shell` (must be 56px wide, height === innerHeight ±1, flex-direction column, position sticky) plus `document.scrollWidth > innerWidth` for horizontal overflow. 30 routes × 4 viewports (1440×900, 1440×1400, 780×900, 400×800) = 120 checks; screenshots land in e2e/screenshots/audit/. Gotchas found: (1) an `overflow-x:auto` wrapper only works when its width is constrained — under `.settings-section` (column flex, `align-items: flex-start`) children size to content, so the wrapper needs `max-width: 100%`; (2) grid floors like `minmax(320px, 1fr)` overflow phones beside a 56px rail — use `minmax(min(320px, 100%), 1fr)`; (3) a select's intrinsic width comes from its longest option — cap it (`max-width: 260px`).
