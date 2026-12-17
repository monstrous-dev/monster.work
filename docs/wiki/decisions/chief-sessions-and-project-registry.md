---
type: Decision
title: Chief sessions + project registry (blank-start conductor, pi files as truth, register-before-work)
description: "**Decision (accepted, 2026-12-05).** Three connected changes to the conductor surface:"
tags: [sessions, chief, projects, architecture]
status: accepted
resource: app/src/lib/server/pi.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Chief sessions + project registry (blank-start conductor, pi files as truth, register-before-work)

**Decision (accepted, 2026-12-05).** Three connected changes to the conductor surface:

1. **The chat is Chief.** The conductor persona is Chief, the app's chief of staff. Its system prompt (pi.ts `homePrompt`) says so, names all ten tools (`list_projects` was the seventh; the workbench round grew the set to fourteen, and 0.14.0's engine removal retired the four zeroshot-conductor run tools — `resume_run`/`stop_run`/`run_status`/`run_logs` — leaving ten, [[chat-first-homepage-pi-conductor-action-chips]]), and instructs it to call `list_projects` before naming a target — Chief understands the context of registered projects. Since 0.8.0 the prompt also tells it each project's composition map lives at `.monster/sfe.json`, and `list_projects` reports its surface/feature/entity counts and whether the map exists.
2. **Sessions, not one transcript.** The pi session file under `pi-sessions/home/` is the source of truth for a conversation's transcript (the SSE `history` frame reads the active session via `buildSessionContext()`; `home_messages` stays as an append-only audit trail only). The app starts with NO pinned session — `SessionManager.create` on first message, so the chat is blank on start. Resume pins a file via `SessionManager.open` (`activateHomeSession`, 409 while a turn runs); sessions list via `SessionManager.list`. UI: Sessions button in the composer opens a drawer; `/sessions` rail page is a resumable table. Scroll on open is instant (`behavior: 'instant'`, overriding app.css smooth).
3. **Projects register before work.** Migration v5 adds `projects` (name, unique path, createdAt). `acceptIntake` and `confirmClassification` refuse unregistered targets; the Chief's `file_work` inherits the gate through the intake contract. `/projects` is the manage+insights page (register form, insights per row: active/total items, runs, failed runs, last activity); unregister is refused only while a RUN is live on the folder (409) — captured/queued work is fine, it just hides until the project is back.

**Refreshed 2026-12-14 (schema v11, v0.6.6):** unregister **flags** the row (`unregisteredAt`) instead of deleting it — the v8 FK children (`direct_sessions`, `project_events`, `dev_servers`) made a hard DELETE throw `FOREIGN KEY constraint failed`. The id stays stable, so re-registering the folder re-arms the SAME row and every child keeps its parent ([[unregister-unlinks-does-not-delete-data]]).

Alternatives considered: session grouping via a `sessionId` column on home_messages (rejected — two sources of truth, legacy rows unreplayable); free-text targets with a warning (rejected — the gate is the point). Consequences: intake/classify tests register folders via a `registered()` helper; legacy unregistered targets in old items still classify only after registration; the Chief's prompt is static between session rebuilds, so live truth comes from `list_projects`.
