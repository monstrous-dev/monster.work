---
type: Entity
title: Zeroshot profile configs (src/lib/server/profiles/) — REMOVED
description: "REMOVED in 0.14.0 with the zeroshot engine: the three bundled cluster configs (bugfix/feature/chore), their README and the whole profiles/ directory are deleted. Kept as the historical record; execution now walks pi graphs with no cluster configs at all."
tags: [zeroshot, profiles, adr-0021, removed]
status: superseded
timestamp: "2026-12-03T21:01:26.255Z"
---

# Zeroshot profile configs (src/lib/server/profiles/) — REMOVED

> **Removed in 0.14.0 (2026-12-17)** with the zeroshot engine ([[zeroshot-engine-removal-in-0-14-0]]).
> `app/src/lib/server/profiles/` no longer exists. The decision page
> ([[archetype-profiles-standalone-zeroshot-configs]]) carries the full history.

## What was it?

Three standalone zeroshot cluster configs shipped inside the app: `bugfix.json`,
`feature.json`, `chore.json`, plus a `README.md` recording the mapping. Each was a copy of a
zeroshot 7.0.1 base template (MIT) with one change — `params.task_type.default` filled in —
because zeroshot's own base templates were written to be driven by its conductor, which supplies
`task_type`; behind a bare `--config` they failed with `Missing required params: task_type`.

| profile | zeroshot 7.0.1 base template | change |
| ------- | ---------------------------- | ------ |
| `chore` | `single-worker` | `task_type.default = "TASK"` |
| `feature` | `worker-validator` | `task_type.default = "TASK"` |
| `bugfix` | `debug-workflow` | none (all params already default) |

## Why did it matter?

Without these, every non-`default` classification died before any agent ran: zeroshot resolved a
bare `--config <name>` only inside its own `cluster-templates/`, where no bugfix/feature/chore
existed (ENOENT). The bundled configs made ADR-0021's classification promise runnable end-to-end.

## Lifecycle

- First added: 2026-12-03 (commit 1a4e119) — found by the Stage D end-to-end run (item 8612b175),
  where every non-default classification ENOENT'd in ~6 s.
- Removed: 2026-12-17 (0.14.0) — the zeroshot engine retired; work types now carry GraphSpecs
  walked by the embedded pi runtime ([[graph-interpreter-is-spec-driven]]), so no cluster configs
  are needed at all. The `PROFILE_RECIPE` copy in `format.ts` died with them.
