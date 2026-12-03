---
type: Learning
title: "vitest.setup.ts: a static $lib import hoists above the MONSTER_WORK_HOME line and freezes env to the real ledger"
description: "A static `import { closeDb } from '$lib/server/db'` in src/vitest.setup.ts was hoisted above the `process.env.MONSTER_WORK_HOME ??=` line; because $lib/server/env computes its exported `env` singlet"
tags: [vitest, sveltekit, import-order, env, testing, monster.work]
timestamp: "2026-12-03T20:20:51.696Z"
resource: src/vitest.setup.ts
---

# vitest.setup.ts: a static $lib import hoists above the MONSTER_WORK_HOME line and freezes env to the real ledger

`$lib/server/env` computes its exported `env` singleton from `process.env` **at module-evaluation time**, and `$lib/server/db` imports it. So a STATIC `import { closeDb } from '$lib/server/db'` at the top of `src/vitest.setup.ts` was hoisted above the setup file's `process.env.MONSTER_WORK_HOME ??= <tempdir>` line — `env.dbPath` froze to the real `~/.monster.work/monster.db` before the override could apply.

Consequence: every test that reached the `db()` singleton (home.test.ts → the conductor's file_work tool → createWorkItem) wrote junk rows into the **production ledger**, which the always-on processor then classified and auto-ran through real pi sessions. (The earlier FK-rebuild learning found 13 such fixture rows.)

**The rule:** nothing from `$lib` may be imported at the top of the setup file. `closeDb` is imported dynamically **inside `afterAll`**, after the env is set — Windows also refuses to delete an open file, so the singleton must close before the temp home is removed.

**Regression guard:** `src/lib/server/env.test.ts` asserts `env.home` is under `os.tmpdir()`, so the freeze cannot silently return.
