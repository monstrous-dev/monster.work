---
type: Artifact
title: E2E test suite (app/e2e)
description: "Playwright/Chromium suite, 11 tests in ~8s: gate seam (5), intake, mailbox, home/conductor, and a 3-test developer-workflow walk on the isolated 5290 server (lifecycle, delivery gate with a real push to a scratch repo, reject-to-queue)."
tags: [testing, e2e]
timestamp: "2026-12-04T23:49:17.921Z"
---

# E2E test suite (app/e2e)

Playwright/Chromium suite — **11 tests in ~8s**, all on the isolated adapter-node server (see
[[e2e-testing-strategy-boot-real-adapter-node]]), no pi/zeroshot engines needed:

- `seam.spec.ts` (5) — the gate seam: healthz public, loopback passes the gate, 401 without token,
  403 foreign origin, full token pairing via `GET /api/settings`.
- `intake.spec.ts` — the intake form journey.
- `mailbox.spec.ts` — the unread mailbox journey.
- `home.spec.ts` — the chat-first conductor renders.
- `workflow.spec.ts` (3, added 2026-12-04) — the developer-persona walk, per
  [[developer-journey-ux-lens-for-workflow-tests]]:
  1. **Lifecycle, no engine** — file → classify → queued → profile chip names its recipe → set
     delivery `push` → note lands in Updates and feed → blocked-by makes it urgent → drop closes it.
  2. **Delivery gate on a seeded review run** — settled passing run seeded by direct SQLite writes
     (`seedReviewRun`); asserts the honest per-level gate copy, the collapsed recap (C3), and that
     the picker offers exactly 2 options; then approve runs the engine's real git against a
     **scratch repo** (work repo + bare upstream from `scratchRepo()`) — commit
     `<title> (monster.work <publicId>)` and `origin/main == main`.
  3. **Reject at the gate** — the item returns to the queue with the reason in `lastRunNote`,
     visible on the page.

Uses a page-object pattern (`e2e/pages/MonsterApp.ts`) with role/label selectors; each test cleans
up its own items; `global-setup.ts` wipes `e2e/.ledger` only when no server is already listening
on 5290. Committed in `2313296` (seam/intake/mailbox/home) and the workflow walk landed
2026-12-04.
