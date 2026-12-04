---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-03T21:48:31.232Z.

## Recent Decisions

- [monster.work replaces chief as the primary dev-work intake on this machine (port 5190)](decisions/monster-work-primary-intake-port-5190.md) — Cutover on 2026-12-03: chief (E:/plugins.monster/chief) was stopped via its own /chief-stop contract and monster.work took over port 5190 as… (2026-12-03)

## Recent Learnings — development patterns

- [Always-up server launched from a pi session dies with the session's job object — launch via WMI](learnings/always-up-server-job-object-wmi.md) — A detached (nohup / detached: true) child of a pi session on this machine runs inside the session's Windows job object (IsProcessInJob=true)… (2026-12-03)
- [DOMException.code is numeric — only string codes may classify a connect error](learnings/domexception-code-numeric.md) — A fetch AbortError's DOMException has a numeric .code (23 for TimeoutError). A start-up guard that accepted any truthy e.code classified a h… (2026-12-03)
- [Git Bash rewrites /PID into a path — set MSYS_NO_PATHCONV=1 for taskkill](learnings/git-bash-taskkill-path-rewrite.md) — Under Git Bash / MSYS, `taskkill /PID <pid> /T /F` has its flag rewritten into a Windows path (C:/Program Files/Git/PID). Run it with MSYS_N… (2026-12-03)
- [vitest.setup.ts: a static $lib import hoists above the MONSTER_WORK_HOME line and freezes env to the real ledger](learnings/vitest-import-order-freezes-env.md) — A static `import { closeDb } from '$lib/server/db'` in src/vitest.setup.ts was hoisted above the `process.env.MONSTER_WORK_HOME ??=` line; b… (2026-12-03)
- [delegate.chain: a {previous} placeholder in the FIRST step arrives as an empty string](learnings/delegate-chain-previous-empty.md) — Observed on the monster.work chief-parity build: a `delegate.chain` was dispatched with Stage B as its first link, its brief saying "read St… (2026-12-03)
- [A <p> that contains <li> silently breaks Svelte 5 hydration](learnings/svelte-hydration-p-li.md) — Symptom (seen on monster.work's /settings): the server-rendered page looks right, but the browser console shows `Failed to hydrate: [object … (2026-12-03)
- [node:sqlite opens with foreign keys ON — rebuilding a parent table needs the PRAGMA flipped outside the transaction](learnings/node-sqlite-fk-rebuild.md) — Context: monster.work's ledger (app/src/lib/server/db.ts) had to change the work_items status CHECK for the mailbox vocabulary (schema v4). … (2026-12-03)

<!-- wiki-memory:end -->
