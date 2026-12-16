---
type: Decision
title: Homepage becomes the work board; the Chief moves to /chief
description: **Decision (accepted, 2026-12-15).** The homepage `/` is now the **work board** — every ticket in any status except closed (dropped), grouped by what it asks of
tags: [homepage, work-board, frontend, design, chief]
status: accepted
resource: app/src/routes/+page.svelte
timestamp: "2026-12-16T10:27:29.233Z"
---

# Homepage becomes the work board; the Chief moves to /chief

**Decision (accepted, 2026-12-15).** The homepage `/` is now the **work board** — every ticket in any status except closed (dropped), grouped by what it asks of you. The Chief conductor chat moved intact to `/chief` (rail icon 2, tent mark); the rail icon 1 is Work (kanban mark) at `/`.

## The board
- **Needs you** (amber mark) — urgent ∪ errors ∪ failed ∪ review-gate. Why-lines: `urgentLine` first, `errorLine` second (error keeps the red).
- **In flight** — phase running ∪ queued; the pulsing proc-dot marks the live run, and a running card sweeps a soft highlight clockwise around its hairline (masked 1px conic ring, 2.8 s, honors `prefers-reduced-motion`) so the live run reads at a glance without adding color.
- **Filed** — captured ∪ classifying.
- **Recently done** — a quiet compact-row strip, recency-sorted, capped 8, "all done →" to the Inbox's done tab. Since 0.9.4 each row's recap renders as one clean sentence via `recapSentence()` (prose.ts) — the recap's first real sentence, never raw markdown (the echoed Source prompt is skipped); the title keeps a 6.5em floor so the recap is what gives way.
- First match wins, so every ticket appears exactly once; inside a group unread first, then freshest.
- **The board orients, it does not list**: each group caps at 6 cards and hands the tail to the matching Inbox tab ("N more on the Inbox"). With a 300-item ledger the page still fits one screen.
- Data: `GET /api/items` (readBoard, one enriched pass shared with the Inbox — tabs and board can never disagree) + `/api/board` for the rail counts; 3 s visibility-gated poll, the Inbox's own pattern. `dropped` is filtered client-side.
- Focus line in the head: "N items need you" / "Running N — nothing needs you" / "Quiet — nothing needs you" / "The board is clear" (only after a load that answered — null never fakes a zero).

## Why this shape
The user asked for a homepage "super focused on work": what to pick up, do next, or what needs attention. A greeting + composer tells you nothing about your work; the tab-count board in the rail was numbers without bodies. The kanban-by-ownership answers the three daily questions in one scroll.

## Alternatives
- Tabbed list like the Inbox (rejected: the Inbox already exists at /inbox; the board must answer priority, not category).
- Full kanban with drag (rejected: statuses are machine-driven; nothing to drag).
- Keeping chat at `/` with a board tab (rejected: the ask was "the homepage becomes the board").

## Consequences
- `/sessions` resume/new now lands on `/chief`; e2e home.spec covers the board (`/`) + chief (`/chief`); visual/gauntlet shots updated.
- Pre-existing e2e failures unrelated to this change remain red (projects Browse button, runs chip filter, work-types save toast — MonsterApp.fileItem's `/inbox/new` → `?tab=new` and role-name fixes landed here; those three specs still need their own pass).
- 2026-12-16 shell round: the board's `<Rail>` now mounts inside the layout-owned sidebar column through `<PageRail>`, and the page lost its `.page` wrapper to the shared `main` ([[global-shell-lives-in-layout-svelte-crumb-bar]]).
- CSS gotcha (historical): `.page a` out-specifies a bare class — card underline kill needed `a.work-card`. The `.page` wrapper is gone since the shell round; the `a.work-card` kill remains.
