---
type: Decision
title: "E2E testing strategy: boot real adapter-node server in isolation"
description: Adopted the `e2e-testing-patterns` skill as the project's standing E2E method. Tests build the real adapter-node output (`build/index.js`) and boot it directly 
tags: [testing, e2e, architecture]
resource: app/e2e/global-setup.ts
timestamp: "2026-12-04T15:23:28.814Z"
---

# E2E testing strategy: boot real adapter-node server in isolation

Adopted the `e2e-testing-patterns` skill as the project's standing E2E method. Tests build the real adapter-node output (`build/index.js`) and boot it directly on port **47290** with a throwaway ledger in `e2e/.ledger` and `MONSTER_NO_PROCESSOR=1`, instead of mocking the server or using the dev server.

This never touches the live 47190 server or `~/.monster.work` ledger (the e2e build turns page rendering back on with `MONSTER_LOCAL_UI=1`), sidesteps the single-instance guard, and still exercises the real HTTP surface (gate, token pairing, API). Run with `cd app && npm run test:e2e`.

Hermetic techniques (workflow.spec.ts, 2026-12-04): a settled passing run is seeded by direct SQLite writes and the engine's real `git push` is proven against a scratch repo — details in [[seeding-the-delivery-gate-in-e2e]] and [[e2e-delivery-gate-runs-real-git]].
