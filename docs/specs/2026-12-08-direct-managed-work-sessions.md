# Spec — Direct | Managed work sessions: named sessions, steering, preview strip

Status: ready to implement · Date: 2026-12-08 · Repo: `E:\monster.work` (git, branch `main`)
Design doc: `docs/design/2026-12-08-direct-managed-work-session-ux.md` (read it first — this spec
implements it and assumes its vocabulary).

Read this whole file before changing anything. Do the steps in order. Do not add features that
are not listed here. When a step says "exactly", copy the text exactly.

---

## 0. Background and locked decisions

monster.work's main chat becomes a **workbench**: one canvas, two brains, a switch between them.

- **Managed** (default, today's behaviour): the conductor files work, the processor runs zeroshot
  clusters, gates pause for the person. New: steering tools, outcome cards in the conversation,
  steering notes that ride into the next run.
- **Direct** (new, armed per project): the session IS a full pi coding agent sitting in the
  project folder — read/edit/bash enabled, every message acted on now, action chips showing what
  it does, the transcript persisted and recorded into the ledger.

Plus a **preview strip** above the composer: document tabs rendered in-app, and a dev-server chip
that runs the project's app and opens it in a real new browser tab.

**Decisions locked by the user (do not revisit):**

1. Direct mode gets **full access to the project folder** (read/edit/bash) — with an option under
   Settings that can restrict it.
2. Direct-session activity **is recorded into the ledger**.
3. **Named sessions per project** — the person starts new sessions depending on scope and task;
   no single standing session.
4. Document tabs: **both** auto-pinned (latest deliverable) and explicitly opened files.
5. Dev-server lifetime: **runs until stopped** (see §11.6 — clarify with the user only if they
   object; the recommendation below is what this spec implements).

## 1. Ground rules for the implementer

- **Never kill Node processes by name.** The only permitted kill is a **recorded pid**
  (`taskkill /PID <pid> /T /F` on win32, `process.kill(pid, 'SIGTERM')` elsewhere) — the pattern
  `zeroshot.ts` already uses. Every spawned child (zeroshot run, dev server) records its pid.
- Windows spawn hygiene: `.cmd` shims go through `shell: true` with `windowsHide: true`; a spawn
  failure resolves as a failed step — never unwinds (mirror `zeroshot.ts`'s `defaultRunner`).
- The hosted SPA stays a pairing client; the API stays loopback-only behind the token seam
  (`hooks.server.ts` untouched). Direct mode changes which tools a *session* has — not where the
  server binds.
- Svelte 5 runes only (`$state`, `$derived`, `$props`, `$effect`). TypeScript strict. Match the
  existing style (tabs, single quotes, comments explain *why*). All copy in English.
- Do not edit files under `docs/wiki/` except the one decision note in §14.
- **Never run `ADAPTER=static npm run build` locally**, and never rebuild while a server is
  running from `app/build/`.

## 2. Files you will create or touch (complete list)

| # | File | New/Mod | What it holds |
|---|------|---------|---------------|
| A | `app/src/lib/server/db.ts` | Mod | schema v8: `direct_sessions`, `project_events`, `dev_servers`; `work_items.steeringNote`; `projects.devCommand`; `settings` key for direct access |
| B | `app/src/lib/server/pi.ts` | Mod | `noTools: 'none'` (keep builtins); `createDirectSession` factory (cwd = project path) |
| C | `app/src/lib/server/direct.ts` | NEW | the direct-session registry: named sessions per project, send/turn/abort, ledger recording |
| D | `app/src/lib/server/devserver.ts` | NEW | dev-server spawn/parse/wait/stop/status/log-tail, recorded pid, DB-backed |
| E | `app/src/lib/server/steering.ts` | NEW | add/peek/clear steering notes (pure + db glue) |
| F | `app/src/lib/server/zeroshot.ts` | Mod | `execute()` compiles the steering note into the run input; clears it |
| G | `app/src/lib/server/home-tools.ts` | Mod | five new conductor tools: `resume_run`, `stop_run`, `run_status`, `run_logs`, `add_steering` + `serve_project`/`stop_project_server` |
| H | `app/src/lib/server/chat.ts` | Mod | two new SSE frames: `run` (outcome card) and `run-log` (live activity line) |
| I | `app/src/lib/server/workitems.ts` / `run-settle.ts` | Mod | publish the `run` frame on settle (item + home hubs); publish `run-log` while live |
| J | `app/src/routes/api/direct/sessions/+server.ts`, `.../[key]/chat/+server.ts`, `.../[key]/chat/stop/+server.ts` | NEW | list/create sessions; SSE stream + POST; stop turn |
| K | `app/src/routes/api/devserver/+server.ts` | NEW | GET status `?projectId`, POST `{ projectId, action: 'start'|'stop' }` |
| L | `app/src/routes/api/projects/[id]/+server.ts` | Mod | PUT `devCommand` (and name) |
| M | `app/src/routes/api/settings/+server.ts` | Mod | expose + accept `directModeAccess` (`full \| files \| off`) |
| N | `app/src/routes/api/projects/[id]/docs/+server.ts` | NEW | GET a document inside the project folder (path-scoped, size-capped) |
| O | `app/src/routes/+page.svelte` (+ new components) | Mod | mode switch, direct session header/switcher, preview strip, outcome cards |
| P | `app/src/lib/components/PreviewStrip.svelte` | NEW | document tabs + server chip |
| Q | `app/src/lib/components/RunOutcomeCard.svelte` | NEW | the in-conversation outcome card with four affordances |
| R | `app/src/lib/components/ModeSwitch.svelte` | NEW | the direct/managed segmented switch (badge + unread dot) |
| S | `app/src/routes/settings/+page.svelte` | Mod | Runtime tab: direct-mode access control |
| T | `app/src/routes/projects/+page.svelte` | Mod | per-project dev command field |
| U | `app/src/lib/client/api.ts` | Mod | typed client calls for the new endpoints |
| V | tests | Mod/New | `direct.test.ts`, `devserver.test.ts`, `steering.test.ts`, plus updates to `pi.test.ts`, `home.test.ts`, `chat.test.ts`, `zeroshot.test.ts`, e2e |

Find leftovers at the end with `grep -rn "TODO\|FIXME" app/src --include=*.ts --include=*.svelte` — must be empty of *new* ones.

---

## 3. Step A — schema v8 (`app/src/lib/server/db.ts`)

Add migration `{ version: 8, sql: \`...\` }` with:

```sql
CREATE TABLE direct_sessions (
    id INTEGER PRIMARY KEY,
    projectId INTEGER NOT NULL REFERENCES projects(id),
    key TEXT NOT NULL UNIQUE,          -- opaque per-session key (randomUUID, no dashes)
    title TEXT NOT NULL,               -- person-editable; default "Session <n>"
    sessionFile TEXT,                  -- pi session file; NULL until the first turn creates one
    armedAt TEXT,                      -- when direct mode was armed for this project's first session
    createdAt TEXT NOT NULL,
    lastUsedAt TEXT NOT NULL
);
CREATE INDEX direct_sessions_project_idx ON direct_sessions(projectId);

CREATE TABLE project_events (
    id INTEGER PRIMARY KEY,
    projectId INTEGER NOT NULL REFERENCES projects(id),
    kind TEXT NOT NULL,                -- 'turn' | 'tool' | 'server' | 'session'
    text TEXT NOT NULL,
    createdAt TEXT NOT NULL
);
CREATE INDEX project_events_project_idx ON project_events(projectId);

CREATE TABLE dev_servers (
    id INTEGER PRIMARY KEY,
    projectId INTEGER NOT NULL UNIQUE REFERENCES projects(id),
    pid INTEGER,
    port INTEGER,
    url TEXT,
    status TEXT NOT NULL DEFAULT 'stopped',   -- 'stopped' | 'starting' | 'running' | 'failed'
    logPath TEXT,
    startedAt TEXT,
    error TEXT
);

ALTER TABLE work_items ADD COLUMN steeringNote TEXT;
ALTER TABLE projects ADD COLUMN devCommand TEXT;
```

Bump `SCHEMA_VERSION` to `8`. Add typed helpers next to the existing ones (same style as
`workitems.ts`): `listDirectSessions(projectId)`, `createDirectSessionRow(projectId, title)`,
`renameDirectSession(key, title)`, `touchDirectSession(key)`, `setDirectSessionFile(key, file)`,
`getDirectSession(key)`, `deleteDirectSession(key)`; `appendProjectEvent(projectId, kind, text)`
(reuse `events.ts`' `clip()` for the text cap); dev-server row readers/writers.

**Direct-mode access** is a global setting (answer 1: an edit option under Settings), stored as a
`settings` table row `direct_mode_access` = `'full' | 'files' | 'off'`, default `'full'`. A tiny
module, `app/src/lib/server/access.ts` (NEW): `getDirectAccess()` / `setDirectAccess(v)` with a
zod enum; `'off'` makes every direct POST answer 403 with a pointer to Settings; `'files'` strips
bash (§4).

## 4. Step B — the session factory (`app/src/lib/server/pi.ts`)

1. Extend `buildSession`'s `noTools` doc and the input type: `'all' | 'builtin' | 'none' | undefined`.
   - `'none'` = pass **no** `noTools` to `createAgentSession` — builtins (read/edit/bash/write)
     stay enabled. (`'builtin'` keeps today's meaning: builtins off, customs on.)
2. New exported factory:

   ```ts
   export async function createDirectSession(projectPath: string, sessionFile: string | null, access: 'full' | 'files', home = env.home): Promise<AgentSession>
   ```

   - `cwd = projectPath` (the project folder — this is the deliberate reversal of
     "cwd is always app-owned"; say so in a comment).
   - System prompt, exactly:

     ```text
     You are a direct work session on the project at <projectPath>. The person steers you with
     every message; act on it immediately with your tools (read, edit, bash). Keep changes small
     and verifiable; say what you changed. You are not the manager: do not file work items or
     start zeroshot runs — file a hand-off only when the person asks.
     ```

   - `noTools`: `'none'` when `access === 'full'`; `'files'` needs bash off — if the SDK cannot
     disable a single builtin, run the session with `noTools: 'none'` but wrap `bash` behind a
     guard: register a custom `bash` tool only for `'full'` and, for `'files'`, add a custom
     `bash` tool that returns exactly `bash is disabled for this session (Settings → Runtime →
     direct-mode access)` and never executes. Verify in `pi.test.ts` which approach actually
     binds; keep the observable contract, not the mechanism.
   - Session manager: `sessionFile ? SessionManager.open(sessionFile, sessionsDir, projectPath) : SessionManager.create(projectPath, sessionsDir)` where `sessionsDir = path.join(home, 'direct-sessions')`.
   - `noContextFiles`, `noSkills`, `noExtensions` stay `true` (small surface; revisit later).
3. Keep a module-level `Map<string, AgentSession>` of **live direct sessions keyed by session
   key**, with `getDirectSession(session)` reusing a live one, and disposal in
   `wireShutdown` (the shutdown hook in `hooks.server.ts` calls a new `disposeDirectSessions()`).

## 5. Step C — the direct-session registry (`app/src/lib/server/direct.ts`, new)

Model it on `home.ts` + `chat.ts` (same three-part split; reuse `runTurn`, `ChatEvent`, `publish`-style fan-out but **per direct session** — copy the hub pattern under a new key space `direct:<key>`):

- `sendDirectMessage(key, body, deps)` — validates (zod, same caps as chat: text ≤ 8000), loads
  the session row, checks access (`getDirectAccess()`; `'off'` → 403 with
  `direct mode is off — enable it in Settings → Runtime`), checks pi readiness, appends nothing
  to `chat_messages` (direct turns are NOT item chat), runs **one turn at a time** (409 while
  answering — copy the `running` set pattern), streams events, and:
  - **Ledger recording (answer 2 — yes):** on turn completion, `appendProjectEvent(projectId,
    'turn', clipped "you said / it did" one-paragraph summary)`; every tool call also lands as a
    `tool` event (`<toolName> — <first line of detail>`) via the existing `tool` frames.
- `directEvents(key, deps, signal)` — replay: the **session file is the transcript**. On connect,
  read the pi session's history via the session (`session.messages` on the live session, or open
  the file read-only) — map to the same `history` frame shape (user/assistant text; tool chips
  from the session's tool records). If reading history from a closed session is awkward, replay
  from `project_events` (turn summaries) with a `partial: true` flag — decide in implementation,
  keep the observable contract: a connecting stream sees past turns.
- `stopDirectTurn(key)` — abort the in-flight turn (mirror `/api/home/chat/stop`).
- `newDirectSession(projectId, title?)` — creates the row, key = `randomUUID().replaceAll('-', '')`.
- Rename + delete endpoints (delete also deletes the session file and stops a live turn).

## 6. Step D — dev servers (`app/src/lib/server/devserver.ts`, new)

- `startDevServer(projectId, deps)`:
  1. Load the project; `devCommand` must be set (else a clear error the UI surfaces as
     "set a dev command on /projects").
  2. Pick a port: scan `47000..47099` with `net.createServer` probe (bind-test, close, use).
     Pass the port to the command by appending `--port <n>` **only if** the command contains
     the literal `--port` placeholder `{{port}}` (e.g. `npm run dev -- --port {{port}}`); else
     run the command as-is and parse the URL from output.
  3. Spawn detached via the `defaultRunner`-style hygiene (shell:true on win32, hidden,
     `stdio: ['ignore', 'pipe', 'pipe']`), pid recorded **in the DB row** (and the row keeps
     `logPath` = `<home>/devserver/<projectId>.log`).
  4. Parse `https?://(localhost|127.0.0.1):<port>\S*` from stdout within 60 s (poll the
     accumulated buffer; each poll also tries `fetch` on the URL). Found → row `running`, url
     stored. Not found in 60 s → row `failed`, `error` = last 10 log lines.
  5. Everything best-effort, never throws — failures land in the row and the chip.
- `stopDevServer(projectId)` — kill the **recorded pid** only (`taskkill /PID <pid> /T /F` on
  win32), row → `stopped`, pid cleared.
- `devServerStatus(projectId)` — the row, plus a live liveness probe (is the URL answering?) so
  the chip shows honest state after app restarts: a row with a pid whose process is gone →
  mark `stopped`.
- `logTail(projectId, lines = 20)` — last N lines for the chip's popover.
- **Lifetime: runs until stopped** (locked decision 5). It survives the app restarting (row
  persists; the chip offers stop by recorded pid).

## 7. Step E — steering notes (`app/src/lib/server/steering.ts`, new)

- `addSteering(publicId, note)` (note ≤ 2000 chars, zod) — writes `work_items.steeringNote`
  (append with `\n\n---\n\n` if one exists — the latest note wins on conflict, keep it simple:
  **replace**, but confirm in the UI copy "replaces any pending note").
- `peekSteering(publicId)`, `clearSteering(publicId)`.
- `zeroshot.ts execute()`: when building the run input, if `steeringNote` is set, append a
  section after the graph process contract:

  ```text
  ## Steering notes (from the person, captured while a previous run was live — treat as instructions)
  <note>
  ```

  then clear the column **only after the run has actually spawned** (same transaction shape as
  `startRun` — do it in the settled path: set when spawning succeeds).

## 8. Step F — conductor tools (`app/src/lib/server/home-tools.ts`)

Add seven tools to `homeTools` (same `defineTool` pattern, one-line `content` + `details`):

- `resume_run { runId: string, prompt: string }` — runs `zeroshot resume <runId> <prompt>` via
  spawnSync with a 10 s cap (it returns fast; the resumed cluster runs detached from here —
  verify behaviour live; if `resume` blocks, run it detached via the runner and record a new
  ledger run row linked to the item). Content: `resumed <runId> with your note`.
- `stop_run { runId: string }` — `zeroshot stop <runId>` (or the recorded-pid registry if the
  run is one of ours — prefer `zeroshot stop`).
- `run_status { runId: string }` — `zeroshot status <runId> --json`, 10 s cap; content = one line
  (state + nodes), details = the parsed JSON.
- `run_logs { runId: string, tail?: number }` — `zeroshot logs <runId>` last N lines (default 20).
- `add_steering { publicId: string, note: string }` — `steering.addSteering`; content mentions
  "applies at the next run".
- `serve_project { projectId: number }` — `devserver.startDevServer`; content = `dev server up
  at <url>` or the failure line.
- `stop_project_server { projectId: number }`.

Update `HOME_TOOL_NAMES` and the conductor system prompt's tool list sentence (it says
"You have seven tools:" — make it match the real count and name the new ones).

## 9. Step G/H/I — SSE frames, outcome cards, live run activity

1. `chat.ts` `ChatEvent` union (and `types.ts`) gains:
   - `{ type: 'run'; run: RunSummary }` — a run settled/changed state;
   - `{ type: 'run-log'; runId: string; line: string }` — one live stdout line (clipped to
     200 chars, LF-split).
2. **Publish on settle:** in the run-settle path (where `finishRun` lands), publish a `run` frame
   to the **item's** hub *and* to the **home** hub, so an outcome card drops into both
   conversations. Map the ledger `RunSummary` (status, verdict, summary, runId, publicId).
3. **Publish while live:** `execute()`'s `onStdout` hook (currently unused) publishes `run-log`
   lines to the item hub while the cluster runs. Clip and throttle: at most ~5 lines/second,
   latest win — a feed, not a firehose.
4. The item page's existing `RunLedger`/`OutcomeCard` stay; the new in-conversation card is
   §12's `RunOutcomeCard`, rendered by `ChatPanel` on `run` frames (both item and home).

## 10. API routes

- `app/src/routes/api/direct/sessions/+server.ts` — GET `?projectId=` → rows + live-state; POST
  `{ projectId, title? }` → row; PATCH `{ key, title }`; DELETE `?key=`.
- `app/src/routes/api/direct/sessions/[key]/chat/+server.ts` — GET (SSE: history → ready → live,
  same contract as the home stream), POST `{ text }` → `SendOutcome` shape.
- `.../[key]/chat/stop/+server.ts` — POST, mirror home's stop.
- `app/src/routes/api/devserver/+server.ts` — GET `?projectId=` → status + logTail; POST
  `{ projectId, action: 'start' | 'stop' }`.
- `app/src/routes/api/projects/[id]/+server.ts` — add PUT `{ name?, devCommand? }` (validate
  devCommand: non-empty, ≤ 500 chars, no newline).
- `app/src/routes/api/projects/[id]/docs/+server.ts` — GET `?path=<relative>` → file content:
  resolve inside the project folder (no `..` escapes — `path.resolve` + prefix check), cap
  512 KB, `text/markdown` or `application/json` passthrough; 404 otherwise. Gate: token (the
  seam covers it), and direct access must not be `'off'`.
- `app/src/routes/api/settings/+server.ts` — GET gains `directModeAccess`; PUT accepts it
  (`'full' | 'files' | 'off'`).

All routes go through the existing seam untouched (same-origin local + token from the hosted SPA).

## 11. UI

### 11.1 Mode switch (`ModeSwitch.svelte`, on `/`)

- A segmented control in the home header next to the title: `Managed | Direct`. **Managed is
  default on every fresh visit** (locked). Mode is component state, not persisted; a small mode
  badge (`MANAGED` / `DIRECT · <project name>`) stays visible while in direct.
- Switching to Direct with no project chosen opens the project picker (list from
  `/api/projects`; the picker is a small popover, not a route).
- Switching to Direct checks `directModeAccess` — `'off'` shows a line with the Settings link
  instead of the session.
- **Unread dot on the Direct side** when the last direct turn ended while managed was shown
  (and vice versa) — the mailbox pattern; cleared on view.
- Each mode keeps its own transcript area (§11.3); switching swaps, never merges.

### 11.2 Arm confirmation

First Direct entry **per project** (no `direct_sessions` rows with `armedAt` for it — or a
`projects.directArmedAt` column; pick one, keep it simple): an inline confirmation card in the
canvas, exact copy:

> Direct mode lets the agent read, edit and run code in `<path>`. Work happens on this machine,
> immediately, without approval gates. Enable for this project?

Buttons: `Enable direct mode` (primary) / `Stay managed`. Arming creates the project's first
session row (armedAt set, title `Session 1`).

### 11.3 Direct session surface

- Header row above the transcript: session switcher (`<select>` of the project's sessions by
  title, newest first) + `New session` button + rename (inline edit on double-click) + delete
  (with confirm). Answer 3: as many named sessions per project as wanted.
- The transcript = the home chat's visual language: user lines, streaming assistant lines,
  **tool chips** for every read/edit/bash call (name, pass/fail dot, one-line detail — e.g.
  `edit — src/app.css`), stop button while a turn runs.
- Hand-off affordance: under the composer, a quiet `File this as work…` link that pre-fills the
  intake flow (title from the session title, spec from the last exchange) and files via
  `file_work`'s API path (`POST /api/intake`) — direct mode never files silently.

### 11.4 Preview strip (`PreviewStrip.svelte`, both modes)

A strip between the transcript and the composer. Absent when empty.

- **Document tabs**: each tab = a file the session opened (the UI watches `tool` frames for
  `read`/`edit` calls whose detail names a project file, and offers a subtle `+ tab` chip when
  one first appears — answer 4's "explicitly opened") **plus** an auto-pinned tab for the
  latest deliverable (answer 4's "both": the newest item's outcome doc for the project, pinned
  left, labelled `latest`). Tab content: fetch `GET /api/projects/<id>/docs?path=…`, render
  `.md` through the existing markdown-lite renderer, `.html` in a sandboxed iframe
  (`sandbox="allow-same-origin"`; no scripts), others as plain text. The strip renders the
  active tab in a right-hand panel (~45% width, collapsible).
- **Server chip** (one per project): states exactly —
  - no `devCommand`: `Dev preview: set a start command on /projects` (link);
  - `starting`: spinner + `Starting the dev server…`;
  - `running`: `▶ dev server on 127.0.0.1:<port>` + `Open ↗` (primary, `window.open(url, '_blank')`)
    + `Stop` + a log-tail popover (last 20 lines);
  - `failed`: `Dev server failed` + the last 10 log lines + `Retry`.
  - The chip shows in **any** session/mode for that project — a running server is project state,
    not session state.

### 11.5 Outcome cards (`RunOutcomeCard.svelte`, in-conversation)

Rendered by `ChatPanel` (item page) and the home canvas on `run` frames. One card: run title,
status chip, one-line summary, and — per state — the affordances:

- `done` + delivery gate pending: `Approve` / `Reject` (existing APIs) + `Adjust & rerun`
  (focus the composer, pre-fill `Adjust the last run: `) + `File follow-up`;
- `failed`: `Resume with note` (composer pre-filled `Resume with: ` — sends via the conductor:
  for the home chat, the conductor picks `resume_run`; on the item page, a direct POST to a new
  `POST /api/runs/[runId]/resume { prompt }` route — add it) + `Adjust & rerun`;
- `running`/`queued`: no affordances, live `run-log` lines stream under it (the item page);
- steering pending on the item: a one-line chip `steering note applies at the next run` with
  `Edit` / `Clear`.

### 11.6 Dev-server lifetime (locked decision 5, stated as built)

The server runs **until stopped**: it survives page closes, mode switches and app restarts (the
row persists; stop always works via the recorded pid). The chip is always reachable from the
project's session. If the person restarts the machine, the chip shows `stopped` and offers
start. No automatic stopping anywhere in v1.

### 11.7 Settings + projects

- Settings → **Runtime** tab gains `Direct mode access`: a three-way select (`Full — read, edit
  and run commands` / `Files — read and edit only` / `Off — no direct sessions`) with one help
  line: `Applies to every project. Managed mode is unaffected.` Persisted via the settings API.
- `/projects` gains a `Dev command` field per project (text input, placeholder
  `npm run dev -- --port {{port}}`, help line: `{{port}} is replaced with a free port when the
  command supports it. The server runs until you stop it.`) — saved by the new PUT.

## 12. Client (`app/src/lib/client/api.ts`)

Typed calls: `directSessions({ projectId })`, `createDirectSession`, `renameDirectSession`,
`deleteDirectSession`, `devServerStatus(projectId)`, `startDevServer`, `stopDevServer`,
`readProjectDoc(projectId, path)`, `setProject(projectId, patch)`, `resumeRun(runId, prompt)`,
`steer(publicId, note)`. The direct SSE client mirrors the home/item trackers (history → live,
reconnect on focus) — extract nothing; copy the pattern.

## 13. Tests

- `direct.test.ts` — registry: create/list/rename/delete; turn gating (409); access gate
  (`off` → 403); ledger recording on turn completion (project_events rows: `turn` + `tool`).
- `devserver.test.ts` — port pick, `{{port}}` substitution, URL parse from stdout buffer,
  timeout → `failed` with log tail, stop kills only the recorded pid (mocked spawn/kill),
  liveness probe marks dead rows `stopped`.
- `steering.test.ts` — add/replace/clear; `zeroshot` input compile includes the section and the
  column clears only after a successful spawn.
- `pi.test.ts` — `'none'` keeps builtins; `files` cannot run bash (observable contract).
- `home.test.ts` — the seven new tools: happy path + failure lines (mocked runners).
- `chat.test.ts` — `run` and `run-log` frames through the hub; settle publishes to both hubs.
- e2e (with `MONSTER_FAKE_CHAT` reused for direct sessions — add a `direct` fake script):
  switch to direct → arm card → enable → send a message → tool chip renders; preview strip with
  a fake doc; outcome card affordances from a seeded run. Keep the existing e2e seams
  (47290/47291, `MONSTER_LOCAL_UI=1`).

## 14. Wiki

One decision note: `docs/wiki/decisions/direct-managed-work-sessions.md` — direct mode as a
deliberate, armed, settings-restricted reversal of "work runs through zeroshot, never through
this session"; named sessions per project; ledger recording of direct turns; dev-server lifetime
(until stopped); steering notes honesty rule (never claim mid-run injection). Add the index line.

## 15. Verification

```bash
cd app
npm run check     # 0 errors, 0 warnings
npm run test      # all green
npm run lint      # your files clean (pre-existing repo lint failures stay out of scope)
```

Manual smoke (no servers killed by name; use recorded pids): switch to direct on a real project,
send "create a scratch.md with today's date", watch the edit chip + document tab appear; start
the dev server chip, open the tab, stop it; file an item, let a run settle, click Adjust & rerun.

## 16. Acceptance criteria

- [ ] Fresh visit to `/` boots in Managed, behaviour identical to today (plus new tools + outcome cards).
- [ ] Switch to Direct requires a project + shows the arm card once per project; arming creates Session 1.
- [ ] Direct messages act immediately; every tool call renders as a chip; turn stop works; sessions are named, switchable, creatable, deletable.
- [ ] Direct turns and tool calls land in `project_events` (ledger recording).
- [ ] Settings → Runtime offers Full/Files/Off and every gate honours it.
- [ ] `add_steering` + the item-page steer affordance put a note into the NEXT run's input (verified in tests) and clear it after spawn; UI never claims mid-run delivery.
- [ ] A settled run drops an outcome card into the item conversation and the home conversation, with the right affordances per state.
- [ ] Preview strip: latest deliverable auto-pinned; read/edit files offered as tabs; docs render in-app; server chip start/open(new tab)/stop/log-tail per §11.4; lifetime until stopped.
- [ ] `/projects` edits a dev command; Settings exposes direct-mode access.
- [ ] Only recorded pids are ever killed; no global Node kills anywhere.
- [ ] `npm run check`, `npm run test` green; no new lint errors in touched files.

## 17. Out of scope

- Per-tool approval prompts inside direct turns (the arm confirmation is the gate).
- Iframing a local dev server inside the hosted SPA (mixed content — new tab instead).
- Mid-run message injection into zeroshot clusters (impossible — stdin ignored).
- Parallel direct turns per session; multiple dev servers per project.
- Mobile layout of the split view.
