---
type: Entity
title: Zeroshot run launcher (src/lib/server/zeroshot.ts)
description: The zeroshot execution core — buildZeroshotArgs (file-based input, --no-isolation, pi provider, receipt, profile precedence), writeBundledProfile, profileConfigArg, runZeroshot (blocking CLI calls), the live-run registry with kill-by-recorded-pid, the run-event sink (live stdout lines + settled cards), and the receipt parser bridging runs to the ledger.
tags: [zeroshot, execution, adr-0019, adr-0021, windows]
resource: app/src/lib/server/zeroshot.ts
timestamp: "2026-12-08T12:44:14.392Z"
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
  `liveRunCount`; `runZeroshot(args, timeoutMs)` — one blocking CLI call (version probe, the
  conductor's `run_status`/`run_logs`/`resume_run`/`stop_run` tools); receipt parsing
  (`receipt.ts`) feeds run settle.
- **Run-event sink**: `setRunEventSink({ onRunLog, onRunSettled })` — hooks.server.ts wires the
  workbench's conversation hubs at module load (same seam as the recap writer, so this module
  never imports them); `emitRunLog` splits stdout into trimmed 200-char lines, rate-limited to
  ~5/s with a dropped-line count, and every settle also lands on the home canvas.
- **Steering**: the pending steering note ([[zeroshot-no-stdin-no-steering]]) rides AFTER the
  process contract in the spec (`steeringSection`) and is cleared by `clearSteeringById` in the
  `onSpawn` callback — only once the run actually spawned, which is what makes "applies at the
  next run" honest.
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
- 2026-12-08 (the direct | managed workbench): `runZeroshot` extracted for the conductor's
  status/logs/resume/stop tools; the run-event sink (`emitRunLog`, `onRunSettled`) feeds the
  workbench's live activity + outcome cards; steering notes compose into the spec and clear on
  spawn; `onStdout` plumbed through `RunOptions`.
