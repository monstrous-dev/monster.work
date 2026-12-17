---
type: Decision
title: "Chat-first homepage: pi conductor with six ledger tools and action chips"
description: "Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 pattern) with exactl"
tags: [monster.work, pi, chat, architecture, homepage]
resource: app/src/lib/server/home-tools.ts
status: accepted
timestamp: "2026-12-17T11:46:48.864Z"
---

# Chat-first homepage: pi conductor with six ledger tools and action chips

Built 2026-12-03 (conductor chat at `/chief` since 0.7.0 — [[homepage-work-board-chief-moves]]): the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 pattern) with **no built-in tools**: custom tools registered via `home-tools.ts`. The set moved with the engine: six at launch (2026-12-04: `set_delivery` added), **14** at the workbench round (2026-12-10 — plus `resume_run`, `stop_run`, `run_status`, `run_logs`, `add_steering`, `serve_project`, `stop_project_server`, `list_projects`), and **10 since 0.14.0** — the four zeroshot-conductor run tools (`resume_run`/`stop_run`/`run_status`/`run_logs`) are gone with the engine (runs are managed from the run ledger's stop route and the item page); the survivors are `ledger_summary`, `list_projects`, `list_items`, `get_item`, `file_work`, `set_delivery`, `run_item`, `add_steering`, `serve_project`, `stop_project_server`. Mechanism: `createAgentSession({ noTools: 'builtin', customTools })` — `noTools: 'all'` would suppress custom tools too; `'builtin'` disables read/bash/edit/write while the customs register and activate. Tools are defined with `defineTool` + TypeBox schemas (`home-tools.ts`); `defineTool<typeof Schema, DetailsType>` is the typing that works (the first generic is the TypeBox schema type, not the static params). Every tool call surfaces as an **action chip** (start → end, pass/fail dot, one-line detail, auto-link to `/work/<id>`) via a `tool` frame in the shared SSE bridge (`chat.ts runTurn` forwards `tool_execution_start/end`). Replies render through a safe markdown-lite renderer (`$lib/client/markdown.ts`: escape first, then grammar; inline code stashed behind NUL placeholders so later passes can't touch it). Persistence: `home_messages` table (schema v3), separate from per-item `chat_messages`. Verified end-to-end on the real SDK: the conductor ran `ledger_summary` and `file_work` in parallel and filed a real item from the browser.
