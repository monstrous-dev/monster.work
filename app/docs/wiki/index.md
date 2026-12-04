---
okf_version: "0.2"
---

<!-- wiki-nav:start -->
## Navigation map

Auto-generated detailed index of every docs/wiki/ concept — the map the LLM uses to locate information. 12 concept(s). Regenerated on init and on wiki_mark_synced. Generated 2026-12-03T21:48:31.237Z.

Each entry: [title](concept-id.md) — description. Links are clickable in /wiki; pass the concept-id (link target minus .md) to wiki_get.

### Decisions

- [monster.work replaces chief as the primary dev-work intake on this machine (port 5190)](decisions/monster-work-primary-intake-port-5190.md) — Cutover on 2026-12-03: chief (E:/plugins.monster/chief) was stopped via its own /chief-stop contract and monster.work took over port 5190 as the always-up primary intake — monster:// registered, Startup .vbs installed, server launched outside the session job.

### Learnings

- [Always-up server launched from a pi session dies with the session's job object — launch via WMI](learnings/always-up-server-job-object-wmi.md) — A detached (nohup / detached: true) child of a pi session on this machine runs inside the session's Windows job object (IsProcessInJob=true) and dies when the session closes. To stand up the
- [delegate.chain: a {previous} placeholder in the FIRST step arrives as an empty string](learnings/delegate-chain-previous-empty.md) — Observed on the monster.work chief-parity build: a `delegate.chain` was dispatched with Stage B as its first link, its brief saying "read Stage A's report in {p
- [DOMException.code is numeric — only string codes may classify a connect error](learnings/domexception-code-numeric.md) — A fetch AbortError's DOMException has a numeric .code (23 for TimeoutError). A start-up guard that accepted any truthy e.code classified a hung probe as `reason: 23`; only `cause.code` strings (ECONNREFUSED) may mean refused.
- [Git Bash rewrites /PID into a path — set MSYS_NO_PATHCONV=1 for taskkill](learnings/git-bash-taskkill-path-rewrite.md) — Under Git Bash / MSYS, `taskkill /PID <pid> /T /F` has its flag rewritten into a Windows path (C:/Program Files/Git/PID). Run it with MSYS_NO_PATHCONV=1, or double the slashes (//PID).
- [node:sqlite opens with foreign keys ON — rebuilding a parent table needs the PRAGMA flipped outside the transaction](learnings/node-sqlite-fk-rebuild.md) — Context: monster.work's ledger (app/src/lib/server/db.ts) had to change the work_items status CHECK for the mailbox vocabulary (schema v4). SQLite cannot ALTER 
- [A <p> that contains <li> silently breaks Svelte 5 hydration](learnings/svelte-hydration-p-li.md) — Symptom (seen on monster.work's /settings): the server-rendered page looks right, but the browser console shows `Failed to hydrate: [object DOMException]` follo
- [vitest.setup.ts: a static $lib import hoists above the MONSTER_WORK_HOME line and freezes env to the real ledger](learnings/vitest-import-order-freezes-env.md) — A static `import { closeDb } from '$lib/server/db'` in src/vitest.setup.ts was hoisted above the `process.env.MONSTER_WORK_HOME ??=` line; because $lib/server/env computes its exported `env` singlet

### Entities

- [scripts/install-autostart.mjs](entities/install-autostart-mjs.md) — Installs Windows login auto-start for monster.work (ADR-0022): an idempotent .vbs in the user's Startup folder that runs `node <abs>/scripts/start.mjs` hidden with cwd = app root; uninstall-autostart.mjs deletes it.
- [scripts/install-launcher.mjs](entities/install-launcher-mjs.md) — Registers the monster:// URL protocol for the current Windows user (HKCU\\Software\\Classes\\monster → node.exe launch.mjs %1) via three reg.exe writes — HKCU only, no admin, idempotent (/f on every reg add).
- [scripts/launch.mjs](entities/launch-mjs.md) — The target of the monster:// protocol handler: probe /healthz (2 s) — up opens the browser; down starts `node scripts/start.mjs` detached with output appended to $MONSTER_WORK_HOME/logs/server.log, polls up to 30 s, then opens the browser.
- [scripts/start.mjs](entities/start-mjs.md) — The always-up entry point of monster.work: a single-instance guard runs before anything binds — already-us opens the browser and exits 0, a foreign listener is named (pid via netstat) and start refuses with exit 1, a free port serves the built app on 127.0.0.1:5190.
<!-- wiki-nav:end -->

