---
type: Learning
title: zeroshot pi workers run --no-session — "continue the session" means seed-from-ledger, not fork
description: zeroshot's pi adapter launches every worker with `--no-session` (a REQUIRED flag in its version contract, task-lib + adapters/pi.js `addRequiredArgs`). The sess
tags: [zeroshot, sessions, direct-mode, pi-runtime, design]
timestamp: "2026-12-15T17:47:29.219Z"
---

# zeroshot pi workers run --no-session — "continue the session" means seed-from-ledger, not fork

zeroshot's pi adapter launches every worker with `--no-session` (a REQUIRED flag in its version contract, task-lib + adapters/pi.js `addRequiredArgs`). The session id captured into the ledger is pi's ephemeral in-memory id — no session file ever exists on disk. Consequences and the design that works:

- **Forking a worker session is impossible** — `SessionManager.forkFrom` needs a file; the terminal's `pi --session <id>` cannot resume it either (pi's store has no such id). Any "continue the run" feature must SEED instead: `SessionManager.create(projectPath)` + `appendSessionInfo(title)` + `appendMessage({ role:'user', content: seed })` where the seed carries the run's full ledger transcript (`readSession` from session.ts, capped at 40k chars). monster.work 0.9.5 does exactly this: POST /api/runs/[id]/chat → a direct_sessions row (sessionFile = the seeded file) → /chat/<key> rides the ordinary direct-session wire (SSE history replays the file; sends continue it). The fork-from-file path stays in run-chat.ts for a future zeroshot that persists sessions.
- The direct-session machinery already replays a cold row's transcript from its file (directEvents → readSessionTranscript) — so a pre-set sessionFile row shows full history with zero extra work.
- Idempotency for "one chat per run": match direct_sessions rows by exact title `Run #<rowId> — <item title>` within the project.
- Gates worth copying: run must have a zeroshot runId; the item's project must be registered; direct-mode access must not be 'off' (the chat IS direct-session machinery).
- Detection helper: `validatorVerdict(raw)` scans run output for `validator | "approved": true` / `Validation: approved` — lets a failed run's ledger row say "pass-with-warning" instead of a log crumb (the settlement mismatch is otherwise invisible on /runs).
