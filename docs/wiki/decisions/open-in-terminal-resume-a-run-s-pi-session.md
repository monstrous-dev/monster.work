---
type: Decision
title: Open in terminal: resume a run's pi session
description: "The work item page gains Open chat + Open in terminal: the /session chat window follows a live run and, since 0.9.5, seeds a continuable session from the run's ledger, while Open in terminal spawns a real terminal (wt.exe first, cmd start fallback) running `pi --session` on the worker's actual session file — resolved read-only from zeroshot's own per-run ledger (raw \"type\":\"session\" events; the worker's last session wins)."
tags: [runs, pi, sessions, terminal, frontend]
status: accepted
resource: app/src/lib/server/session-terminal.ts
timestamp: "2026-12-15T15:46:42.463Z"
---

# Open in terminal: resume a run's pi session

**Decision (0.9.2, 2026-12-15).** A run's session now has two surfaces, both reachable from the work item page's header (next to the badges): **Open chat** — the `/session/<publicId>?run=<id>` chat window, which follows a live run but can't steer it — and **Open in terminal** — a real terminal on this machine running `pi --session` on the worker's actual session, so a person can read the run live and take the wheel by hand. The chat follows a run; the terminal resumes it.

**Since 0.9.5 Open chat is continuable, not just a read-only follower:** when the run has no worker session file to fork, `POST /api/runs/[id]/chat` seeds a fresh app-owned pi session in the project folder whose first message carries the run's full ledger transcript (capped at 40k chars), then registers it as a direct session — the person keeps chatting from where the run left off ([[run-chat-seeded-session-endpoint]]). Fork-from-file stays for a future zeroshot that persists worker sessions.

## How the session is resolved (all read-only, no model call)

- The pi session id comes from **zeroshot's own per-run message ledger** (`~/.zeroshot/<runId>.db`): its raw pi events carry `"type":"session"` lines with the worker's session id. When the ledger is gone, the plain-text `.log` artifact carries the same raw lines.
- **The worker's LAST session wins** — retries spawn fresh sessions, and the last attempt is the one that settled the run; any agent's last session is the fallback.
- The session file is located in **pi's per-folder store** (`~/.pi/agent/sessions/<munged-cwd>/<…id>.jsonl`). Since 0.9.6 there is **no bare-id fallback**: zeroshot launches pi workers with `--no-session` (its adapter's contract), so a recorded session id is ephemeral — pi's store has no file for it and `pi --session <id>` cannot resume a run that no longer exists. No file → the run is sessionless → 409, honestly, pointing at Chat. ([[zeroshot-workers-are-sessionless-by-design]])
- The terminal opens in the item's **target project** — the same folder pi reopens in — falling back to the home directory.

## The spawn and the contract

- `wt.exe -d <cwd> cmd /k pi --session <ref>` first (a real Windows Terminal tab, cwd pre-set), `cmd /c start` as the honest fallback; detached, stdio ignored, unref'd — the server never waits on the child. Non-Windows answers a clear "only wired on Windows" error.
- `POST /api/runs/[id]/terminal` maps outcomes onto HTTP: 404 unknown run, 409 when the run never reached the engine, its ledger records no pi session, **or the recorded session has no file in pi's store (sessionless — zeroshot workers run `--no-session`, and the 409 body says so and points at Chat)**, 400 when no launcher answers, 200 with `{sessionId, sessionFile, launcher}` otherwise — an error body that names the reason, never a stack trace. Validation and the spawn live in `session-terminal.ts` with the spawn injectable, so the 9 unit tests never open a real window (they also caught a latent bug: the transcript-artifact fallback could never yield a session — a non-iterable was silently swallowed).
- Trust model: read-only ledger access, one detached spawn, no model call — the same trust the FolderPicker endpoint already carries on a loopback server owned by the operator. The raw transcript view itself is [[raw-session-page-session-publicid]].
