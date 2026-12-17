---
type: Decision
title: Open in terminal: resume a run's pi session
description: "Superseded 2026-12-17 (0.13.1, no-terminal-windows): the Open-in-terminal button and POST /api/runs/[id]/terminal are gone — the app must never show a terminal window. Sessions now open silently via Chat, which forks the pi-receipt-named session or seeds a fresh one from a zeroshot-era run's ledger transcript. This concept remains for the session-resolution helpers (ledger → session id → pi store) chat still uses."
tags: [runs, pi, sessions, terminal, frontend]
status: superseded
resource: app/src/lib/server/session-terminal.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Open in terminal: resume a run's pi session

> **Superseded (0.13.1, 2026-12-17):** the terminal surface this decision introduced is **removed** — the "Open session in Terminal" button and `POST /api/runs/[id]/terminal` no longer exist, per [[no-terminal-windows-chat-only-surface]]. Every spawn site is audited to `windowsHide: true`. What survives: the read-only session resolution below (now in service of Chat — [[run-chat-seeded-session-endpoint]]) and the 0.9.5 chat seeding. The terminal sections are kept for the record.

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
