# Spec — Shared pi session store + native slash commands in direct mode

Status: implemented (2026-12-10) · Date: 2026-12-10 · Repo: `E:\monster.work` (git, branch `main`)
Decision: [[share-pi-s-native-session-store-between-monster-work-and-ter]] (narrows ADR-0020's isolation —
auth/models stay app-owned, the sessions root becomes deliberately shared).

Read this whole file before changing anything. Do the steps in order. Do not add features that are
not listed here. When a step says "exactly", copy the text exactly.

---

## 0. Background and locked decisions

pi's `/resume` picker reads one directory: `~/.pi/agent/sessions/--<encoded-cwd>--/` (cwd encoded by
stripping the leading slash and replacing `/`, `\`, `:` with `-`, wrapped in `--...--`). Session
files are JSONL whose first line (header) carries `id`, `cwd`, `timestamp`. Today monster.work
parks its sessions outside that root:

- managed item sessions: `~/.monster.work/pi-sessions/<publicId>/`, cwd = `~/.monster.work/items/<publicId>`
- direct sessions: `~/.monster.work/direct-sessions/` (flat), cwd = the project path

So nothing monster.work creates is resumable from a pi terminal in the project folder, and the app
cannot see terminal-created sessions. Two user decisions are locked:

1. **Shared store** — direct sessions are written into pi's native per-cwd store so `/resume` in
   the project folder always lists them, in both directions (terminal ↔ app). Managed item sessions
   stay app-owned but get a fork-on-done hand-off into the project dir.
2. **Native slash commands in direct mode** — `/new`, `/resume`, `/fork`, `/rename`, `/model`,
   `/compact`, `/thinking` work in the direct-mode chat, mapped to SDK calls. pi's interactive TUI
   commands are not available in-process, so the app implements the mapping itself (§6).

SDK facts this spec relies on (verified in pi 1.8.0 `dist/core/session-manager.{js,d.ts}`):

- `SessionManager.create(cwd, sessionDir?)` — omit `sessionDir` → default per-cwd store.
- `SessionManager.open(path, sessionDir?, cwdOverride?)` — opens one file; header carries cwd.
- `SessionManager.list(cwd, sessionDir?)` — the picker's "Current Folder" listing; with the default
  dir it lists that dir; with a custom dir it filters by header-cwd match.
- `SessionManager.listAll(sessionDir?)` — the "All" tab; scans the sessions root.
- `SessionManager.forkFrom(sourcePath, targetCwd, sessionDir?)` — new file, header cwd = target.
- `SessionManager.getDefaultSessionDir(cwd)` — exported; returns (and mkdirs) the encoded dir.
- `manager.appendSessionInfo(name)` — writes the display name the picker and `getSessionName()` show.
- `session.compact()` — "the manual entry point used by /compact".
- `session.setModel(model)` / `runtime.getAvailableSnapshot()` — the /model surface.
- `prompt(text, { expandPromptTemplates: true })` — dispatches extension commands and expands
  project prompt templates; monster.work currently passes `false` everywhere (chat.ts:187).

## 1. Ground rules

- **Never kill Node processes by name.** Only recorded pids (`taskkill /PID <pid> /T /F` on win32).
- Never run `ADAPTER=static npm run build` locally, never rebuild while a server runs from `app/build/`.
- Windows spawn hygiene: `shell: false` + resolved entries, hidden windows (mirror `zeroshot.ts`).
- Svelte 5 runes only. TypeScript strict. Tabs, single quotes, comments explain *why*. English copy.
- Do not edit files under `docs/wiki/` (the decision note is already recorded).
- Never write auth/models into the shared store: only session JSONL is shared. The app's pi config
  stays at `~/.monster.work/pi-agent` (ADR-0020, narrowed — see the decision note).
- One-writer rule (invariant for every step): a session file has exactly one writer at a time.
  The app treats a file it did not just write as foreign input — reopen before appending (§5).

## 2. Files you will create or touch

| # | File | New/Mod | What it holds |
|---|------|---------|---------------|
| A | `app/src/lib/server/pi.ts` | Mod | `createDirectSession` writes to the default store; direct sessions get prompt templates enabled |
| B | `app/src/lib/server/session-store.ts` | NEW | shared-store reader: list/join/label sessions per project |
| C | `app/src/lib/server/direct-commands.ts` | NEW | the `/` command table for direct mode (§6) |
| D | `app/src/lib/server/direct.ts` | Mod | command dispatch before `runTurn`; stale-file reopen (§5); delete removes the native-store file |
| E | `app/src/lib/server/chat.ts` | Mod | `runTurn` accepts `expandPromptTemplates` (direct passes `true`; home stays `false`) |
| F | `app/src/lib/server/db.ts` | Mod | schema v10: `work_items.handoffSessionFile` |
| G | `app/src/lib/server/workitems.ts` | Mod | fork-on-done hand-off at the delivery-approval path |
| H | `app/src/routes/api/projects/[id]/sessions/+server.ts` | NEW | GET the joined session list for a project |
| I | tests | New/Mod | `session-store.test.ts`, `direct-commands.test.ts`, updates to `pi.test.ts`, `direct.test.ts` |

## 3. Step A — direct sessions into the native store (`pi.ts`)

Replace the session-dir logic in `createDirectSession` (pi.ts:478) exactly:

```ts
const manager = sessionFile
	? SessionManager.open(sessionFile) // header carries cwd; no custom dir — the file IS in the store
	: SessionManager.create(projectPath); // default store: ~/.pi/agent/sessions/--<encoded project>--
```

Delete the `sessionDir` mkdir line. Leave a one-line comment: direct sessions share pi's native
per-cwd store per the 2026-12-10 decision — that is what makes `/resume` in the project folder list
them. Keep the rest of the factory unchanged (`cwd: projectPath`, system prompt, `DIRECT_TOOLS`).

Also in `buildSession`'s resource loader: direct sessions need project prompt templates so `/`-named
templates expand (§6). Add an input flag `promptTemplates?: boolean` (default `false`); when true,
pass `noPromptTemplates: false` to `DefaultResourceLoader` (everything else stays `true` — skills,
extensions and context files stay off). `createDirectSession` sets `promptTemplates: true`.

**Migration (one-time, idempotent).** In `direct.ts`, next to the registry init, add
`migrateDirectSessionFiles(home)`:

- For every `direct_sessions` row whose `sessionFile` points inside `~/.monster.work/direct-sessions/`:
  copy the file to `SessionManager.getDefaultSessionDir(<the row's project path>)` (this creates the
  dir if needed), update the row's `sessionFile` to the new path, then `SessionManager.open(newPath)`
  and `appendSessionInfo('monster.work — ' + title)` so the picker shows the origin.
- Copy, never move; leave the legacy dir untouched (cheap rollback). Track completion in a `settings`
  row `direct_session_migration = 'v1'` so it runs once.
- If a project row no longer resolves (project deleted), skip it and leave the file where it is.

## 4. Step B — the shared-store reader (`session-store.ts`, new)

One module, pure + db glue, mirroring the house three-part split:

- `listProjectSessions(projectPath, home)` — `await SessionManager.list(projectPath)` → `SessionInfo[]`
  (id, cwd, name?, created, modified, messageCount, firstMessage). No filtering beyond what pi does.
- `listForApp(projectId, database)` — joins `listProjectSessions(project.path)` with
  `direct_sessions` rows on absolute path equality (normalize separators before comparing) and with
  `work_items.handoffSessionFile`. Each result is
  `{ path, id, name, created, modified, messageCount, firstMessage, source: 'app' | 'terminal' | 'handoff', sessionKey? }`.
  `source: 'app'` when a direct_sessions row owns it, `'handoff'` when a work item handed it off,
  `'terminal'` otherwise (a pi terminal created it — the app can still display and, via §5, reopen it).
- Live status, minimal: `mtimeMs` within 2 minutes → `recentlyActive: true`. The app's own live
  session map (direct.ts) ORs in an exact `live: true` for sessions it holds open. No fs.watch in
  this step — the picker refreshes on every request.

## 5. Step C — one-writer hygiene in `direct.ts`

- **Stale reopen.** In the send path, before reusing a live session: if the row's `sessionFile`
  mtime is newer than the live manager's last-known write, dispose the live instance and reopen
  fresh (`SessionManager.open(file)` re-reads the file, so terminal turns are visible). Record the
  mtime after each app turn.
- **Delete.** `deleteDirectSession` removes the file at the row's `sessionFile` (now inside the
  native store). If the path is outside `~/.pi/agent/sessions/` (pre-migration leftover), still
  delete it — it is a monster.work-owned file either way. Never delete any other file in the store.
- **No quiet overwrite.** If the app holds a live session and the file changed externally within the
  last 2 minutes, surface a one-line warning in the SSE stream (`direct file changed on disk —
  reopened`) rather than silently branching.

## 6. Step D — native slash commands (`direct-commands.ts`, new)

Dispatch happens in `sendDirectMessage` before `runTurn`: text starting with `/` is parsed as
`/<cmd> [args...]`; unknown commands fall through to a normal turn **with a leading note** that the
command is not one of the supported ones (so the model can say so) — except when the project defines
a matching prompt template, which `expandPromptTemplates: true` (Step A) handles first.

Command table (exact behavior):

- `/new` — pi-faithful: resets THIS row to a fresh transcript (`sessionFile` cleared; the next
  send materializes a new file in the native store). The old file stays in the store, reachable
  via `/resume`. Reply: one line saying so.
- `/resume [n | id-prefix]` — no args: reply with the last 10 sessions from `listForApp`
  (`n. name — firstMessage (when, source)`), newest first. With an argument: pick by list index or
  unique id prefix, dispose the current live session, point the row at the chosen file
  (`setDirectSessionFile`), reopen. Cross-project ids are out of scope (the list is per-project).
- `/fork` — `SessionManager.forkFrom(currentFile, projectPath)` into the native store; switch the
  row to the new file; name it `<old name> (fork)`.
- `/rename <name>` — `manager.appendSessionInfo(name)`; reply with the new name.
- `/model [query]` — no args: reply with the available snapshot (provider/model, mark the current
  one). With a query: unique match → `session.setModel(model)`; ambiguous → the filtered list.
- `/compact` — `await session.compact()`; reply with the CompactionResult summary line. Refuse while
  a turn is running (same 409 path as send).
- `/thinking <level>` — set the session's thinking level (verify the exact setter name on
  `AgentSession` at implementation time; the session manager has `appendThinkingLevelChange`).
- `/help` — exactly this list, one line each.

Commands emit a `command` SSE frame (`{ command, text }`) through the direct-session hub; the UI
renders it as a distinct, non-model chip. Command turns are NOT recorded into `chat_messages` and
do not append user text to the session file — they are control operations on it. `/new`, `/resume`
and `/fork` end with a `switched: true` flag so the canvas refetches history. Every command lands
in the ledger as one `project_events` row with kind `'command'` (a new ProjectEventKind value) —
the ledger records the control op; the replay path still filters to kind `'turn'`, so command rows
never pollute a cold session's history.

## 7. Step E — fork-on-done hand-off (`db.ts`, `workitems.ts`)

- Schema v10: `ALTER TABLE work_items ADD COLUMN handoffSessionFile TEXT;` (bump `SCHEMA_VERSION`).
- At the delivery-approval path (where an item's status flips to done — `setDeliveryLevel` /
  the approve endpoint in `workitems.ts`): if the item's linked session file exists and
  `handoffSessionFile` is NULL, `SessionManager.forkFrom(itemSessionFile, projectPath)` into the
  project's native dir, name the fork `monster.work — <item title>`, store the fork path in
  `handoffSessionFile`. Idempotent by the NULL check. Failures are logged, never thrown — the
  approval must not fail because a hand-off could not be written.
- The hand-off is a fork: the item's own session file stays the app's source of truth; the fork is
  a read-only gift to the terminal. `/resume` shows it; continuing it in the terminal does not write
  back into the item.

## 8. Step F — API (`sessions/+server.ts`, new)

`GET /api/projects/[id]/sessions` → `listForApp(projectId)` as JSON. Loopback-only auth like every
other route. No POST — switching sessions happens through the direct chat (§6) and existing
session endpoints.

## 9. Acceptance criteria

- [ ] A direct session created in monster.work writes its JSONL into `~/.pi/agent/sessions/--<encoded project cwd>--/` and appears in a pi terminal's `/resume` (Current Folder) in that project, with name `monster.work — <title>` after migration/naming.
- [ ] A session created in a pi terminal in the project folder appears in `GET /api/projects/[id]/sessions` with `source: 'terminal'`.
- [ ] One-time migration copies legacy `~/.monster.work/direct-sessions` files, updates `direct_sessions.sessionFile`, names them, runs once (`direct_session_migration = 'v1'`), and leaves the legacy dir untouched.
- [ ] A terminal turn on a file the app holds stale causes the app to reopen (not branch) on the next send, with the one-line warning frame.
- [ ] `/new /resume /fork /rename /model /compact /thinking /help` all work in direct mode per §6; unknown `/x` falls through to the model; home/managed mode chat behavior is byte-for-byte unchanged (`expandPromptTemplates` stays false there).
- [ ] Approving a done item with a session file produces exactly one named fork in the project's native dir and sets `handoffSessionFile` (schema v10 migration applied).
- [ ] All new unit tests pass; `grep -rn "TODO\|FIXME" app/src --include=*.ts --include=*.svelte` is empty of new ones.
