---
type: Learning
title: zeroshot removal is coupled to legacy run history rendering
description: `pirun.ts` deliberately imports shared helpers (`composeSpec`, `emitRunLog`, `resolveCwd`, sink/recap getters) from `zeroshot.ts`, so deleting zeroshot requires
tags: [zeroshot, migration, cleanup]
timestamp: "2026-12-17T10:23:48.382Z"
---

# zeroshot removal is coupled to legacy run history rendering

`pirun.ts` deliberately imports shared helpers (`composeSpec`, `emitRunLog`, `resolveCwd`, sink/recap getters) from `zeroshot.ts`, so deleting zeroshot requires first extracting these into a neutral `run-support.ts`. ~661 refs across ~30 files inventoried in TODO-8a8a4cc0.

Also: `prose.ts` cleaners, ledger readers (`session.ts`, `seedFromLedger`), and `~/.zeroshot` DBs + stored receipts must be KEPT — historical runs (#1–#10) and their Chat-from-ledger rendering depend on them; deleting execution-side zeroshot code alone is safe.
