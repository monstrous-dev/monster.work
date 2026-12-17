---
type: Decision
title: Archetype controls become 'Work types' feature
description: "Ported chief's archetype controls into monster.work as **work types** (user explicitly rejected the 'archetype' name): `/work-types` overview plus `/work-types/<slug>` detail with delivery default (only wired/honest levels allowed), auto-run, auto-confirm, timeout minutes, an engine select (zeroshot | pi — feature/bugfix/chore seed to pi since 0.13.0), a per-type pi model override (empty inherits the Settings → Agent default), and an editable cluster-config override. Added `/runs` cross-item run ledger modeled on chief's runs ledger."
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
- **timeoutMinutes** — the rope one run gets, 5–120; both engines read it via `getWorkTypeSettings` (`execute()` in zeroshot.ts, the pi walker in pirun.ts). Defaults: 20 default/bugfix, 40 feature, 15 chore ([[engine-runs-cap-at-20-minutes]] records the fixed 20-min cap this replaces).
- **engine** (0.12.0) — what executes this type's runs: `zeroshot` (the legacy CLI) or `pi` (the embedded runtime). Seeded defaults since the graph migration (0.13.0): feature, bug-fix and chore are `pi`; `default` stays `zeroshot`. An explicit engine in a saved settings row always wins ([[engine-dispatch-per-work-type]], [[run-work-type-graphs-on-embedded-pi]]).
- **model** (0.13.1) — this type's pi model as `provider/id`; null inherits the app-wide default. Precedence: work-type model → Settings → Agent default → pi's own choice ([[model-selection-precedence-chain]]), resolved once per run and logged into the run log. Applies to `engine: pi` runs; zeroshot types show a hint.

## Cluster config override

`effectiveConfig` shows override-vs-bundled; `saveConfigOverride` writes the edited JSON to `$MONSTER_WORK_HOME/profiles/<key>.json` — the exact spot [[archetype-profiles-standalone-zeroshot-configs]] says zeroshot resolves first — and reset deletes it. Types map to slugs via `slugFor`/`keyForSlug` (bugfix → `bug-fix`). API: `/api/work-types` (list), `/api/work-types/[slug]` (save).

Alternatives: keep archetype settings buried in config files (rejected — chief parity means the person tunes the machinery in the app), or a free-form profile registry (rejected — four types, one control surface each, is the whole feature).
