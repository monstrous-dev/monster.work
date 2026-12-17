---
type: Decision
title: Archetype profiles ship as standalone zeroshot cluster configs
description: "REMOVED in 0.14.0 with the zeroshot engine — the bundled profiles/{bugfix,feature,chore}.json cluster configs, their buildZeroshotArgs precedence and the settlement brackets are history; every work type now runs on the embedded pi runtime (pirun.ts), which carries the settlement contract in run-support.ts's composeSpec. Kept as the historical record.",
tags: [zeroshot, profiles, adr-0021, classification, execution, removed]
status: superseded
timestamp: "2026-12-17T11:46:48.864Z"
---

# Archetype profiles ship as standalone zeroshot cluster configs

> **Removed in 0.14.0 (2026-12-17).** The zeroshot engine, `zeroshot.ts`, the bundled
> `app/src/lib/server/profiles/{bugfix,feature,chore}.json` and `profiles/README.md` are deleted;
> the per-type engine select is retired and legacy stored values are ignored, never routed
> ([[zeroshot-engine-removal-in-0-14-0]]). Every work type now walks its graph on the embedded
> pi runtime ([[run-work-type-graphs-on-embedded-pi]]); the settlement contract this page
> describes for profile prompts lives on as `SETTLEMENT_HEAD` in `run-support.ts`'s
> `composeSpec` (the pi walker consumes it at the top of every spec). Everything below is the
> historical record.

The classifier (ADR-0021) names a profile per item — `bugfix`, `feature`, `chore` — but zeroshot
7.0.1 cannot run any of them out of the box: a bare `--config <name>` resolves only inside its own
`cluster-templates/` (ENOENT before any agent ran, ~6 s), and its `base-templates/` shapes fail with
`Missing required params: task_type` because zeroshot's conductor is what supplies that param.
Found by the Stage D end-to-end run against the real server (item 8612b175).

## The decision

The app ships one standalone cluster config per archetype, bundled at build time:

- `app/src/lib/server/profiles/chore.json` — copy of zeroshot 7.0.1 `single-worker`, `params.task_type.default = "TASK"`
- `app/src/lib/server/profiles/feature.json` — copy of `worker-validator`, `task_type` defaulted
- `app/src/lib/server/profiles/bugfix.json` — copy of `debug-workflow` (every param already defaults)

Each file is the base template's shape (source: zeroshot 7.0.1, `@the-open-engine/zeroshot`, MIT)
with that one default filled in; `profiles/README.md` records the mapping. The JSON is bundled as
import modules (`BUNDLED_PROFILE` in zeroshot.ts) and materialized per run by `writeBundledProfile`
into the item's run dir: `~/.monster.work/items/<publicId>/profile-<name>.json` — the app's own
file, overwritten freely, never a person's.

## Precedence (buildZeroshotArgs)

1. **Authored** — `$MONSTER_WORK_HOME/profiles/<name>.json` wins: zeroshot takes an absolute path
   as-is, and the folder survives `zeroshot update`.
2. **Bundled** — the archetype's shipped config, materialized for this run.
3. **Bare name** — handed to zeroshot to resolve in its own `cluster-templates/` (a config it may
   ship later; not found → zeroshot's own error lands in the ledger).
4. **`default`** (and anything that is not a plain lowercase name) — **no `--config` flag at all**;
   zeroshot uses its own default conductor config.

## Where the recipe is said (2026-12-04)

The UI surfaces each profile's one-line recipe from `PROFILE_RECIPE` in `app/src/lib/client/format.ts` — engine truth written once, next to the configs it describes (ADR-0021): `bugfix` → Debug Workflow (planner → worker → validator), `feature` → Worker + Validator, `chore` → Single Worker, `default` → zeroshot's own default, no flag. It shows on the Classification panel under the proposal, as help text beside the profile select, and as the work page's profile chip tooltip. When a profile's cluster shape changes, update both the JSON and `PROFILE_RECIPE`.

## Alternatives rejected

- **Bare `--config chore`** — ENOENT: zeroshot resolves names only inside its own
  `cluster-templates/`, where no chore/bugfix/feature exists.
- **Pointing at zeroshot's `base-templates/`** — `Missing required params: task_type`; those
  shapes are written to be driven by its conductor.
- **Mapping every archetype to the default conductor** — would gut ADR-0021's classification
  promise: the person picked bugfix/feature/chore for a reason.

Superseded by [[zeroshot-engine-removal-in-0-14-0]] (0.14.0); refined [[zeroshot-native-thin-manager-for-monster-work]] (ADR-0021) historically. Items filed before profiles existed were unaffected:
`default` still passed no flag.

## Settlement contract in the prompts (2026-12-10, tail reminder 2026-12-15)

The three bundled configs' agent system prompts (workers and validators) now **open with a
"SETTLEMENT CONTRACT (READ FIRST)" block** — the final message must be the closing JSON result
block, raw JSON only — so the demand sits at the top of every agent's context, the one position
that survives long sessions. composeSpec states the same contract at the top of the spec.md and
its old "finish with a short summary" instruction (a prose-finishing order that fought the JSON
demand) is gone. Diagnosis and the honest pass-with-warning fallback:
[[settle-contract-marks-success-runs-failed]].

Refreshed 2026-12-15 (commit `26ab5c6`): glm workers still chronically ended runs with prose
instead of the closing JSON block (`structured_output_invalid`, three consecutive failures on one
item), so every agent prompt in the three profiles — worker, validator and the bugfix
investigator — also **ends with a short final-message settlement reminder** at the tail, the
recency position. The same item settled done on the next run. The opening block and the tail
reminder now bracket each agent's context.

## Relationships

- [[zeroshot-native-thin-manager-for-monster-work]] — refines it: named profiles made standalone.
- `app/src/lib/server/zeroshot.ts` — `BUNDLED_PROFILE`, `writeBundledProfile`, `buildZeroshotArgs`, `profileConfigArg`.

## Source

- `app/src/lib/server/zeroshot.ts` — precedence logic and materialization
- `app/src/lib/server/profiles/` — the three configs + README
