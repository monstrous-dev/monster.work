# Working on a project in real time — the Direct | Managed work session

Analysis · 2026-12-08 · monster.work app

This distils three asks into one design and checks it against what the engine can honestly do:

1. *Be in a session, working realtime on a project, steering/adding with each message, iterating on results at the moment they appear.*
2. *Do it in the main chat on a project — and run the document or the app's server in a tab next to the session.*
3. *Two modes with a switch: **direct | managed** — managed is the default.*

---

## 1. The core idea: one chat, two speeds

monster.work already has two speeds of work — they just live in different places today:

- **Managed** (today's main chat): the conductor files work, the processor classifies and queues, zeroshot clusters run, gates pause for your yes. Asynchronous, audited, safe. You steer *between* runs.
- **Direct** (new): the session IS the worker — a full pi coding agent sitting in the project folder. You say something, it reads/edits/runs right now, you see the effect and say the next thing. Synchronous, conversational. You steer *every message*.

The switch isn't two apps or two pages. It's one canvas — the main chat — whose *brain* changes:

| | **Managed** (default) | **Direct** |
|---|---|---|
| The brain | conductor pi session, 7 ledger tools, no file access | pi coding agent, full read/edit/bash in the project folder |
| Who does the work | zeroshot clusters, one run at a time | the session itself, this turn |
| Latency of a message | filed → classified → queued → run (minutes) | acted on now (seconds) |
| Audit | ledger runs + receipts + gates | session transcript + tool-call chips |
| Best for | "add auth to the app", parallel work, delivery | "tweak this component", live iteration, debugging with the server up |
| Risk | low (gates, rope, no local writes by chat) | real (the agent edits and runs code) — armed explicitly |

**Managed stays the default** — every fresh visit to `/` boots in managed, exactly today's behaviour. Switching to direct is a deliberate act per project.

---

## 2. What the engine can honestly do (the constraints that shape the UX)

These are facts from the code and the zeroshot CLI, and the design must never promise past them (the app's standing rule: the UI offers only what the engine wires).

**Managed runs cannot be whispered into.** A zeroshot cluster is a child process with `stdin: 'ignore'` — there is no mid-run message injection. `zeroshot attach` exists but is a human TTY, not an API. What the engine *does* give:

- `zeroshot resume <id> [prompt]` — continue a failed/settled cluster **with your prompt**. This is real iteration on an outcome.
- `zeroshot stop <id>` / recorded-pid kill — stop now, then re-run with steering.
- The run input is built per run — a **steering note** captured mid-run can honestly be appended as "## Steering notes (from the person)" to the *next* run's spec.
- `zeroshot status --json` / `inspect --json` / `logs` — live observability of nodes and agents.
- The runner already has an `onStdout` hook that nothing consumes yet — live activity streaming is nearly free.

So in managed mode, a message during a live run is honest as: *queued for the next run* (shown as "applies at next run"), with one-click "stop & apply now" for urgent steering. The UI never says "sent to the running agents".

**Direct mode is genuinely per-message.** The session factory (`buildSession`) already takes `cwd` and tool configuration; today every session is deliberately tool-less or ledger-only ("work runs through zeroshot, never through this session" — a prompt-injection defence). Direct mode is a *new, dedicated* session type that reverses that stance on purpose: `cwd` = the project folder, builtins on (read/edit/bash/write). That is what pi is. It gets its own session id per project (the proven `wtchat-<key>` pattern) so context persists across visits. Extensions, skills and context-file loading stay off at first — small surface.

**Preview tabs have a hard web constraint.** The hosted SPA is https; iframing a local `http://127.0.0.1:<port>` dev server from it is mixed content — browsers block it. But a **top-level new browser tab** to loopback is allowed everywhere. So:

- **Server preview** → the app starts the project's dev server (spawned detached, pid recorded, URL parsed from its stdout, waited-for), and the session shows a live server chip: starting → up on 127.0.0.1:5173 → stop. Click → `window.open` — a real new browser tab you can snap next to the session. Honest and robust; no proxy, no new server surface.
- **Document preview** → fetched through the token-gated API and rendered **inside the app**, as a tab in a preview strip next to the chat (markdown via the existing renderer; HTML in a sandboxed iframe). A document is data, not a server — it needs no new tab.

---

## 3. The design

### 3.1 The canvas: one main chat, one switch

The home page keeps its chat-first layout. In the header, next to the project context, sits the mode switch:

```
[ monster.work   ·  project: monster.work ▾   |  ⬤ Managed ● Direct ]        (chat canvas)
```

- **Managed** boots every time (your rule). Switching to **Direct** without a project selected asks you to pick one — direct is meaningless without a folder to work in.
- Switching modes swaps the session behind the same canvas. Each mode keeps its own transcript per project (managed = today's `home_messages`; direct = its own persisted pi session, resumable). The switch never mixes the two histories; a thin divider line in the rail (or a small mode badge on the header) always says which one you're looking at.
- Switching away from direct while a turn is running keeps the turn running server-side; coming back shows it settled (unread dot on the switch — the mailbox pattern).

### 3.2 Managed mode: today, plus the steering tools

The conductor keeps its seven ledger tools and gains the ones iteration actually needs (all already proven patterns in `home-tools.ts`):

- `run_item`, `get_item`, `file_work` … (existing)
- `resume_run(runId, prompt)` → `zeroshot resume` — "take that failed run and continue it with this note"
- `stop_run(runId)` — graceful stop
- `run_status(runId)` / `run_logs(runId, tail)` — the agent can *see* the run before deciding
- `add_steering(publicId, note)` — attach a steering note that the next run's input carries ("## Steering notes (from the person)")

And the outcome moment becomes actionable in place: when a run settles, an **outcome card lands in the conversation flow** (a new `run` frame in the existing SSE bridge) with four inline affordances — *Adjust & rerun* (composer pre-filled), *Resume with note* (failed runs), *Approve / reject* (review gate, already exists), *File follow-up*. Iterating on an outcome = clicking one of those and typing a delta. That is the "adhoc iteration at that point" ask, in managed form.

### 3.3 Direct mode: the pair-programmer session

Switching to direct on a project arms a session with full tools in the project folder. First arm per project asks once:

> Direct mode lets the agent read, edit and run code in `E:\some\project`. Work happens on this machine, immediately, without approval gates. Enable for this project?

(One confirmation, remembered per project; the ledger records that it was armed. Managed mode and the gates stay untouched.)

In direct mode:

- Every message steers the worker itself — replies stream, and every read/edit/bash call shows as an **action chip** (the home chat's proven pattern: tool name, pass/fail dot, one-line detail) so you can see what it is doing while it does it.
- A **stop** button aborts the current turn (the bridge already supports abort).
- The session is persistent per project (`SessionManager.open`, fixed id) — you leave and come back mid-task without re-explaining.
- Delivery is manual: direct mode makes changes in your working tree; if you want the managed pipeline from here, *hand off* — a "file this as work" affordance turns the session's last exchange into a filed item (the conductor's `file_work`, one click).

### 3.4 The preview strip: document + server tabs next to the session

A slim strip above the composer (both modes; content-driven — absent until there is something to preview):

```
[ 📄 SPEC.md ] [ 📄 index.html ] [ ▶ server: dev · :5173 · running  (open ↗) (stop) ]      [composer]
```

- **Document tabs** (in-app, split view next to the chat): the session's deliverables and any file it mentions. Rendered in-app (markdown-lite for `.md`, sandboxed iframe for `.html`), fetched through the API path-scoped to the project. Re-fetches when a turn touches the file — you watch the document evolve while iterating.
- **Server chip** (one per project): `serve_project` / `stop_server` tools the session (and you, via a button) can call. The app runs the project's configured dev command detached (pid recorded — the house rule: only recorded pids are ever killed), parses the URL it prints, waits for it, and the chip turns green with its port. **Open ↗ → a new browser tab** (`window.open` — loopback navigation is allowed from https). The chip stays in the session: state, port, last log lines, stop.
- Per-project **dev command** setting on `/projects` (with a suggested default read from `package.json` scripts), so the chip knows what to run.

This gives the literal ask — *run the document or the app's server in a tab next to the session* — with one honest mechanism each: documents render in-app beside the chat; the server lives in its own browser tab you can snap alongside.

### 3.5 What a message does, by mode and state

| State | Managed | Direct |
|---|---|---|
| Idle | conductor files/runs/answers (today) | the agent acts on it now |
| Work live (run / turn) | message lands as a steering note — *"applies at next run"* + "stop & apply now" | turn runs to completion; message queues as the next turn (409 today; becomes a visible queue line) |
| Outcome arrives | outcome card in the flow: adjust / resume / approve / follow-up | effect visible in the preview strip immediately |
| Gate (review) | approve/reject inline — unchanged | n/a (no gates; you are the gate) |

---

## 4. Honesty rules (non-negotiable, they keep trust)

1. Never claim a message reached a running cluster — "applies at next run" or nothing.
2. Gates stay human: managed never auto-approves; direct mode has no gates, which is exactly why it arms explicitly and per project.
3. Only recorded pids are ever killed (dev servers, runs alike).
4. The preview strip shows real state: a chip that says "starting" means the URL isn't answering yet; failure shows the log tail.
5. Direct mode's transcript and tool chips are the audit — they persist, they are not collapsible decoration.
6. The switch never hides which brain is answering: mode badge on the canvas at all times.

## 5. Feasibility map — what exists vs. what's new

**Exists (reused as-is):** in-process pi sessions + `runTurn` bridge + SSE replay/fan-out (`chat.ts`), action-chip rendering, markdown renderer, home conductor + 7 tools, processor + gates, zeroshot runner with `onStdout` hook, recorded-pid kill, per-project folder registry, pairing seam (the hosted SPA can steer all of this remotely — the intelligence runs on your machine, as always).

**New (build order):**

1. **Direct session type** — `buildSession` variant: cwd = project path, builtins enabled, fixed session id per project; arm-confirmation state per project. *(Small — the factory takes everything needed.)*
2. **Mode switch + per-mode transcripts** on `/`; composer, stop, unread on the switch.
3. **Conductor steering tools** — `resume_run`, `stop_run`, `run_status`, `run_logs`, `add_steering` (home-tools pattern; `zeroshot resume/stop/status` are one CLI call each).
4. **Steering notes → run input** — a column + a `## Steering notes` section compiled into the next run's spec; consumed-and-cleared.
5. **Outcome cards in the conversation** — a `run` frame in the SSE bridge + card component with the four affordances.
6. **Preview strip** — document tabs (API file-read scoped to the project + renderer) and the server chip (`serve_project`/`stop_server`, detached spawn, stdout URL parse, `window.open`).
7. **Per-project dev command** setting on `/projects`.

## 6. Open questions

1. **Direct mode permissions** — full builtins from message one (my recommendation, with the arm confirmation), or an editable allow-list per project (edit-only first, bash opt-in)?
2. **Direct sessions and the ledger** — should each direct turn be recorded as ledger events on the project (searchable in `/runs`-like history), or is the session transcript enough?
3. **One direct session per project, or named ones?** ("the auth refactor session" vs the project's one standing session) — I'd start with one standing session.
4. **Document tabs default set** — latest deliverable auto-pinned, or only what the session explicitly opens?
5. **Dev server rope** — unlimited while the chip is up (it's the user's own machine), or tie it to the session being open?

## 7. Next step

Turn this into an implementation spec (the §-by-§ file-level kind that went well last time), or start with the smallest vertical slice: **direct mode with the mode switch + document preview**, since 1–2 of the feasibility list make the core experience real.
