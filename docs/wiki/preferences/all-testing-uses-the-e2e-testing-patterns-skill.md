---
type: Preference
title: All testing uses the e2e-testing-patterns skill (Playwright)
description: "All monster.work testing follows the **e2e-testing-patterns skill** (`E:\skills.te9.dev\e2e-testing-patterns\SKILL.md`, with `references/details.md` for full pa"
tags: [testing, e2e, playwright, skill]
timestamp: "2026-12-04T15:23:00.659Z"
---

# All testing uses the e2e-testing-patterns skill (Playwright)

All monster.work testing follows the **e2e-testing-patterns skill** (`E:\skills.te9.dev\e2e-testing-patterns\SKILL.md`, with `references/details.md` for full patterns) — user directive, 2026-12-04: "use this test each time from now on".

Concretely, every testing task in this project:

- Loads that skill first and applies its philosophy: test user-visible behavior, not implementation; few E2E tests on critical journeys; independent, deterministic tests; role/label or `data-testid` selectors (never CSS classes / nth-child); no fixed-sleep waits.
- Runs the Playwright suite: `cd app && npm run test:e2e` (builds adapter-node, boots it isolated on port **5290** with `MONSTER_WORK_HOME=e2e/.ledger`, `MONSTER_NO_PROCESSOR=1`, `APP_ORIGIN=http://127.0.0.1:5291` — never touches the real 5190 server or `~/.monster.work`).
- Suite layout: `app/playwright.config.ts`, `app/e2e/*.spec.ts`, page object `app/e2e/pages/MonsterApp.ts`. New journeys get new focused specs reusing the page object; selectors change only inside the page object.
- Keeps unit tests (vitest, 451 strong) for logic and gate rules; E2E proves the wiring and user journeys only.
- Never send conductor chat messages in E2E — that spawns a real pi session; assert render-level state instead.
