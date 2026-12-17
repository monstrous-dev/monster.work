---
type: Decision
title: Archetype controls become 'Work types' feature
description: "Ported chief's archetype controls into monster.work as **work types** (user explicitly rejected the 'archetype' name): `/work-types` overview plus `/work-types/<slug>` detail with delivery default (only wired/honest levels allowed), auto-run, auto-confirm, timeout minutes, and a per-type pi model override (empty inherits the Settings → Agent default). The engine select and the cluster-config override are retired (0.14.0) — every type runs on the embedded pi runtime. Added `/runs` cross-item run ledger modeled on chief's runs ledger."
tags: [feature, work-types, runs]
resource: app/src/lib/server/work-types.ts
timestamp: "2026-12-17T11:46:48.864Z"
---

# Archetype controls become 'Work types' feature

**Decision (accepted, 2026-12-05).** Ported chief's archetype controls into monster.work as **work types** (user explicitly rejected the 'archetype' name — see [[call-them-work-types-not-archetypes]]): `/work-types` overview plus `/work-types/<slug>` detail, and a `/runs` cross-item run ledger modeled on chief's runs ledger.

## The controls per type

Stored as JSON in the settings table under `work-type:<key>` keys (`app/src/lib/server/work-types.ts`), validated with zod:

- **deliveryLevel default** — applied at queue time *only when the person never chose a level themselves*: `confirmClassification` writes the type default only while `deliverySet` is false, and `setDeliveryLevel` stamps `deliverySet = 1`. Migration v6 added that column (`app/src/lib/server/db.ts`). Only wired levels are offered ([[ui-offers-only-wired-delivery-levels]]).
- **autoRun** — the processor's start selection skips queued items whose type has it off, leaving the run to the person (default on).
- **autoConfirm** — the processor confirms a classifier proposal only when `autoConfirmable(proposal)` AND the type allows it (default on).
- **timeoutMinutes** — the rope one run gets, 5–120; the pi walker reads it via `getWorkTypeSettings` as its per-run deadline (`pirun.ts`). Defaults: 20 default/bugfix, 40 feature, 15 chore ([[engine-runs-cap-at-20-minutes]] records the fixed 20-min cap this replaces).
- **engine** (0.12.0, RETIRED 0.14.0) — chose `zeroshot` (the legacy CLI) or `pi` (the embedded runtime) per type; feature/bug-fix/chore seeded to `pi` in 0.13.0 and `default` followed in 0.14.0, when the zeroshot engine was removed ([[zeroshot-engine-removal-in-0-14-0]]). The select is gone from the UI and API; a legacy row's stored `engine` key is ignored on read — never routed ([[run-work-type-graphs-on-embedded-pi]]).
- **model** (0.13.1) — this type's pi model as `provider/id`; null inherits the app-wide default. Precedence: work-type model → Settings → Agent default → pi's own choice ([[model-selection-precedence-chain]]), resolved once per run and logged into the run log. Since 0.14.0 it applies to every run — all runs are pi.

## Cluster config override (removed 0.14.0)

Historical: `effectiveConfig` showed override-vs-bundled and `saveConfigOverride` wrote an edited cluster-config JSON to `$MONSTER_WORK_HOME/profiles/<key>.json` ([[archetype-profiles-standalone-zeroshot-configs]]) — both died with the bundled profiles and the engine. Types still map to slugs via `slugFor`/`keyForSlug` (bugfix → `bug-fix`). API: `/api/work-types` (list), `/api/work-types/[slug]` (save).

Alternatives: keep archetype settings buried in config files (rejected — chief parity means the person tunes the machinery in the app), or a free-form profile registry (rejected — four types, one control surface each, is the whole feature).
