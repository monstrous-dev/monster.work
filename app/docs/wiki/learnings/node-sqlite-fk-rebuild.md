---
type: Learning
title: "node:sqlite opens with foreign keys ON — rebuilding a parent table needs the PRAGMA flipped outside the transaction"
resource: src/lib/server/db.ts
description: "Context: monster.work's ledger (app/src/lib/server/db.ts) had to change the work_items status CHECK for the mailbox vocabulary (schema v4). SQLite cannot ALTER "
tags: [monster.work, sqlite, node-sqlite, migration, testing]
timestamp: "2026-12-03T19:57:46.897Z"
---

# node:sqlite opens with foreign keys ON — rebuilding a parent table needs the PRAGMA flipped outside the transaction

Context: monster.work's ledger (app/src/lib/server/db.ts) had to change the work_items status CHECK for the mailbox vocabulary (schema v4). SQLite cannot ALTER a CHECK, so the table is rebuilt (create new → INSERT…SELECT → DROP old → RENAME). work_items is the parent of runs, chat_messages and item_events.

**Gotcha 1 — the default:** `new DatabaseSync(path)` (node:sqlite) enables foreign keys by default (`enableForeignKeyConstraints: true`). The old comment in db.test.ts that "freshDb leaves SQLite's default" (off) was wrong: FKs are enforced in every test database too.

**Gotcha 2 — the transaction:** `PRAGMA foreign_keys` is a silent no-op inside a transaction. `DROP TABLE work_items` with child rows and FKs enforced fails with "FOREIGN KEY constraint failed".

**The recipe that works (migrate()):** read `PRAGMA foreign_keys` → if a pending step is flagged `rebuildsForeignKeyParent` and FKs were on, `PRAGMA foreign_keys = OFF` **before** BEGIN → run the steps → COMMIT → `PRAGMA foreign_keys = ON` → `PRAGMA foreign_key_check` (throw if any row breaks an FK: fail the boot, not a request). On ROLLBACK, turn FKs back on too. Same ids, same rows; child FK clauses keep pointing at the table by name.

**Companion fix — hermetic tests:** before this, tests that reached `db()` unmocked opened and migrated the operator's REAL `~/.monster.work/monster.db` and wrote junk items into it (13 test-fixture rows were found and soft-deleted). `src/vitest.setup.ts` now gives every test run a private temp home (`MONSTER_WORK_HOME`) and sets `MONSTER_NO_PROCESSOR=1`; it closes the singleton before removing the folder (Windows refuses to delete an open file).
