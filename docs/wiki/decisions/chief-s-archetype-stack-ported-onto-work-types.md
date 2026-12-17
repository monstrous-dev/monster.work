---
type: Decision
title: Chief's archetype stack ported onto work types (versioned graphs + process chat + pele diagrams)
description: "**Decision (accepted, 2026-12-06).** `/work-types` now carries chief's full archetype stack, ported from E:\plugins.monster\chief (src/lib/server/{archetypes,pr"
tags: [work-types, process-graphs, chief-parity, chat, pele]
status: accepted
supersedes: decisions/archetype-controls-become-work-types-feature
resource: app/src/lib/server/work-type-graphs.ts
timestamp: "2026-12-15T09:23:20.061Z"
---

# Chief's archetype stack ported onto work types (versioned graphs + process chat + pele diagrams)

**Decision (accepted, 2026-12-06).** `/work-types` now carries chief's full archetype stack, ported from E:\plugins.monster\chief (src/lib/server/{archetypes,process_chat,graphspec,pele_svg,seed}.ts + ChatDock): each work type has ONE **versioned process graph** (GraphSpec: worker/reviewer/script/approval/delivery nodes, pass/reject edges, bounded repair loops, delivery tail), edited through a **docked process chat** whose proposals land as **pending drafts** with node-level diffs — never applied by the chat itself. Approve inserts the next `graph_versions` row and activates it; discard keeps the current graph. The graph renders server-side as **pele SVG** (mermaid), with version tabs, a past-version toggle (`?v=N`), a version timeline, and the always-present audit trail in `work_type_chat`.

## What landed where

- **Model** `app/src/lib/server/graphspec.ts` — chief's module verbatim (validate/diff/mermaid), state colours restyled to Midday zinc.
- **Render** `app/src/lib/server/pele-svg.ts` — chief's pele_svg.ts port; adds the `pele` npm dep (mermaid→SVG, `data-node` stamping).
- **DB v7** (`db.ts`): `work_type_graphs` (one row per type, currentVersionId), `graph_versions` (immutable, UNIQUE(typeKey,version)), `work_type_drafts` (pending/approved/rejected + diff summary), `work_type_chat` (display + audit), `work_items.graphVersionId`.
- **Seed** `seed.ts`: chief's exact bugfix/feature/chore graphs (review loop, maxRepairLoops 2, approval gate, leave-local tail) + a single-reviewer loop for `default`; idempotent, called from `db()` after migrate.
- **Chat** `work-type-graphs.ts` — chief's process_chat merged with archetypes reads: `WorkTypeChat` (busy map, pending-draft lock, `monster-edit` fence parsing, validate→diff→draft, approve in one transaction with a note taken from the proposing turn). The session is **in-process pi** (ADR-0020) with a FIXED session id per type (`wtchat-<key>`) so `SessionManager.findById` re-opens the same conversation file every turn — chief's resumable-session pattern without RPC children. `MONSTER_FAKE_CHAT=add-reviewer|invalid|plain` swaps a scripted starter (tests + smoke).
- **Execution bridge**: `confirmClassification` pins the type's ACTIVE `graphVersionId` on the item (chief parity: items keep the version they queued with); `execute()` compiles the pinned-or-active graph via `graphForRun` + `graphProcessContract` into the run input's `## Process contract` section. The graph is real, not decoration.
- **API**: `/api/work-types` (cards + graph facts), `/api/work-types/[slug]` GET (detail: versions, server-rendered SVGs, draft, messages) + PUT (settings incl. the previously dropped `timeoutMinutes`), `/[slug]/chat` POST, `/[slug]/draft` POST (approve/discard).
- **GUI**: chief's card grid (rail icon, v-active / draft-pending chips, delivery·items·versions facts), chief's detail layout (title row with version/draft chips, draft panel with diff + compare toggle + Decide column, graph panel with version tabs + node chips + validation errors, timeline) — in Midday zinc, monster.work's `ui-*` components, and an inline lucide `Icon.svelte` (no icon dependency). This app's own Controls and cluster-config cards stay beneath the graph. Since the 2026-12-16 shell rounds the page carries **no crumbs and no eyebrow** (rules/page-headers-no-eyebrow-no-breadcrumb) and the ChatDock is no longer a sticky 380px column beside the graph — it mounts inside the layout-owned right sidebar via `<PageRail label="Work type chat">` ([[global-shell-lives-in-layout-svelte]]).

## Alternatives considered

- Keep the JSON cluster-config editor as the only editing surface (rejected — that was the gap the user named; chief parity means the person tunes the process in the app, and edits must be reviewable drafts, not raw JSON).
- Spawn `pi --mode rpc` children like chief (rejected — ADR-0020 keeps backend intelligence in-process; the fixed-session-id resume achieves the same context persistence).
- Un-pinned graphs, always-active (rejected — chief's rule that queued items keep their version is what makes mid-flight edits safe).

## Consequences

- Schema v7 runs + graphs seed automatically on the next boot of the real app; existing items get NULL graphVersionId and fall back to their type's active graph at run time.
- Validated by 500 unit tests + a live e2e (fresh temp home, fake chat): chat → draft with rendered diff → approve → v2 active → item pinned → past version renders.
