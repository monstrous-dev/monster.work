---
type: Entity
title: Zeroshot profile configs (src/lib/server/profiles/)
description: Three standalone zeroshot cluster configs bundled with the app — bugfix (debug-workflow), feature (worker-validator), chore (single-worker) — copies of zeroshot 7.0.1's base templates with task_type defaulted, so --config works without zeroshot's conductor.
tags: [zeroshot, profiles, adr-0021]
resource: app/src/lib/server/profiles/README.md
timestamp: "2026-12-03T21:01:26.255Z"
---

# Zeroshot profile configs (src/lib/server/profiles/)

## What is it?

Three standalone zeroshot cluster configs shipped inside the app: `bugfix.json`,
`feature.json`, `chore.json`, plus a `README.md` recording the mapping. Each is a copy of a
zeroshot 7.0.1 base template (MIT) with one change — `params.task_type.default` filled in —
because zeroshot's own base templates are written to be driven by its conductor, which supplies
`task_type`; behind a bare `--config` they fail with `Missing required params: task_type`.

| profile | zeroshot 7.0.1 base template | change |
| ------- | ---------------------------- | ------ |
| `chore` | `single-worker` | `task_type.default = "TASK"` |
| `feature` | `worker-validator` | `task_type.default = "TASK"` |
| `bugfix` | `debug-workflow` | none (all params already default) |

## Why does it matter?

Without these, every non-`default` classification died before any agent ran: zeroshot resolves a
bare `--config <name>` only inside its own `cluster-templates/`, where no bugfix/feature/chore
exists (ENOENT). The bundled configs are what make ADR-0021's classification promise runnable
end-to-end.

## Details

- **Location**: `app/src/lib/server/profiles/`
- **Interface**: bundled as JSON import modules (`BUNDLED_PROFILE` in `zeroshot.ts`); materialized
  per run by `writeBundledProfile` into `~/.monster.work/items/<publicId>/profile-<name>.json`
- **Precedence**: a person's `$MONSTER_WORK_HOME/profiles/<name>.json` always wins over these

## Relationships

- [[archetype-profiles-standalone-zeroshot-configs]] — the decision that ships them
- [[zeroshot-run-launcher-src-lib-server-zeroshot-ts]] — consumes them via buildZeroshotArgs

## Lifecycle

- First added: 2026-12-03 (commit 1a4e119) — found by the Stage D end-to-end run (item 8612b175),
  where every non-default classification ENOENT'd in ~6 s.
