---
type: Entity
title: Zeroshot run launcher (src/lib/server/zeroshot.ts)
description: The zeroshot execution core — buildZeroshotArgs (file-based input, --no-isolation, pi provider, receipt, profile precedence), writeBundledProfile, profileConfigArg, live-run registry with kill-by-recorded-pid, and the receipt parser bridging runs to the ledger.
tags: [zeroshot, execution, adr-0019, adr-0021, windows]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-06T09:02:33.455Z"
---

# Zeroshot run launcher (src/lib/server/zeroshot.ts)

## What is it?

The app's zeroshot execution core (ADR-0019): it turns a work item into one zeroshot cluster run —
`zeroshot run <spec.md> --no-isolation --provider pi --quiet --result-file <receipt.json>` — and
bridges the settled receipt back into the ledger.

## Why does it matter?

It is the only path by which work actually runs: processor, run button and home conductor all land
here. It owns the argv contract, the profile precedence (ADR-0021), the single live-run registry,
and the Windows spawn hygiene (`.cmd` shim through cmd.exe, hidden window, spawn failure resolves
as a failed step — never unwinds; only recorded pids are ever killed).

## Details

- **Location**: `app/src/lib/server/zeroshot.ts`
- **Interface**: `buildZeroshotArgs(spec, resultFile, profile?, home?, bundled?)` — argv builder
  with profile precedence (authored `$MONSTER_WORK_HOME/profiles/<name>.json` → bundled config →
  bare name; `default`/odd input → no flag); `writeBundledProfile(profile, dir)` — materializes a
  bundled archetype config into the run dir; `profileConfigArg(profile, home)` — home-only
  composition for callers that know nothing bundled; `startZeroshotRun` / `stopAllRuns` /
  `liveRunCount`; receipt parsing (`receipt.ts`) feeds run settle.
- **Configuration**: the per-run rope is the item's work type `timeoutMinutes` (5–120 min; defaults 20 for default/bugfix, 40 feature, 15 chore) read at spawn via `getWorkTypeSettings`; `RUN_TIMEOUT_MS` 20 min remains the module's fallback constant; `BIN` = `zeroshot.cmd` on win32, else `zeroshot`.

## Relationships

- [[archetype-profiles-standalone-zeroshot-configs]] — the bundled profiles it consumes
- [[zeroshot-profile-configs-src-lib-server-profiles]] — the config files on disk
- [[monster-work-app-core-zeroshot-execution]] — ADR-0019 decision it implements

## Lifecycle

- First added: Stage B (2026-12-03) — CLI runner over the ledger.
- 2026-12-03 (commit 1a4e119): profile precedence rewritten — bundled archetype configs added,
  bare-name fallback kept for configs zeroshot ships later.
- 2026-12-05: the rope became per work type — `execute()` reads `timeoutMinutes` from
  work-types.ts (chief parity: Feature 40, Chore 15); [[archetype-controls-become-work-types-feature]].
