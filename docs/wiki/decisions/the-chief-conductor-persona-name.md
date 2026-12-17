---
type: Decision
title: "The Chief: the conductor's UI persona name"
description: "**Decision (2026-12-08/09, chat-restyle round).** The managed-mode conductor is named **the Chief** in the UI — chat role pill `chief` (with live status), aria-labels `Chief`, the rail accordion kicker `The Chief`, and the lucide `tent` icon as its mark. This is monster.work's own persona, distinct from the old chief app in E:\\plugins.monster\\chief."
tags: [naming, ui-copy, chief, conductor]
resource: app/src/routes/chief/+page.svelte
timestamp: "2026-12-17T11:46:48.864Z"
---

# The Chief: the conductor's UI persona name

The managed-mode conductor (the embedded pi session, ADR-0020 pattern) is
addressed in the UI as **the Chief**:

- chat role pill reads `chief` plus a muted live-status suffix
  (`chief · classifying`, `chief · running`) — `app/src/routes/chief/+page.svelte`
- **Home since 0.7.0:** the homepage became the work board
  (decisions/homepage-work-board-chief-moves) and the Chief's conductor chat
  moved intact to `/chief` (rail icon 2) — the claims above verify against
  that route now, not `app/src/routes/+page.svelte`
- greeting/empty-state copy speaks of the Chief in third person ("The Chief
  reads your ledger, files work with you…"); composer aria-label
  "Message the Chief"
- the sidebar rail accordion is kicked `The Chief` with a "What the Chief can
  do" tools table (`app/src/lib/components/Rail.svelte`)
- its mark is the official lucide **`tent`** icon (rail nav + accordion;
  commit `72d7a44`), per rules/all-icons-must-use-official-lucide-data

**Disambiguation:** "the Chief" here is monster.work's own conductor persona,
not the old chief app at `E:\plugins.monster\chief` (see
learnings/port-5190-is-occupied-by-chief-not-monster-work for that one).
Historical decisions may still say "conductor" — that is the same component;
its user-facing name is the Chief. Architecture-level docs (tool lists, the
10 home tools since 0.14.0 — was 14) keep "conductor" as the internal term.
