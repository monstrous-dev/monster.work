---
type: Learning
title: monster.work intake auto-runs a zeroshot cluster on the filing session's own tree
description: "Filing a work item at `POST http://127.0.0.1:47190/api/intake` (the chief-first gate) is not just tracking: monster.work's background processor classifies the new item and auto-runs a zeroshot cluster against the target project — on the filing session's own working tree."
tags: [monster-work, background-processor, zeroshot, gotcha, process-safety]
resource: app/src/lib/server/processor.ts
timestamp: "2026-12-10T08:39:44.428Z"
---

# monster.work intake auto-runs a zeroshot cluster on the filing session's own tree

Filing a work item at `POST http://127.0.0.1:47190/api/intake` (the chief-first gate) is not just tracking: monster.work's background processor classifies the new item within seconds and starts a **zeroshot run against its `targetProject`, un-isolated** (`--no-isolation --provider pi`). On 2026-12-03 a pi worker filed the Midday restyle with `targetProject: "E:/monster.work"` and then had a second agent editing the same files in the same working tree, within ~40 seconds — it rewrote `app/src/app.css` and `app/src/app.html` before it was stopped. This is the same destructive pattern as the chief-resurrection learning, now on monster.work's own server.

## What to know

- **Work types gate this (2026-12-05):** the processor only confirms a proposal when the work type's `autoConfirm` is on, and only auto-starts queued work when its `autoRun` is on (`getWorkTypeSettings` in work-types.ts). Both default to on, so the auto-run behaviour below still holds — but a type switched off at `/work-types` leaves its queueing/starting to the person.
- **The session that will do the work must not let the processor dispatch it.** Either file the item with a `targetProject` that is not the code tree, or pause the processor / set `MONSTER_NO_PROCESSOR=1` first, or file only after the work is done (as a record).
- `chief_check` still targets the **retired chief on 5191** (`~/.chief/data/lock.json`), not monster.work on 47190 — it reports "item not found / session unlinked" and can resurrect that chief, whose processor then also dispatches against `E:/monster.work/app`.
- **A run is two process trees.** The 47190 server spawns `node <zeroshot-entry> run <spec.md>` — shell:false, argv exact, the real JS entry resolved from the PATH shim by `resolveZeroshotEntry` (that child PID is what the server records) — but zeroshot also starts a **detached supervisor** `node …/@the-open-engine/zeroshot/task-lib/watcher.js <task-name> <cwd> <log>` whose child is the `pi --mode json` worker. Killing only the recorded tree leaves the watcher + worker alive and still writing files.
- Safe stop, per the house rule (never by image name): identify PIDs by command line (`Get-CimInstance Win32_Process`, filter on the item's spec path or `watcher.js <task> E:\<tree>`), then `taskkill /PID <pid> /T /F` for the watcher first, then the cluster's cmd tree. The server's own exit handler then marks the run `failed` in the ledger — leave it, add an operator note explaining why.
- Leftover edits from the killed run land in tracked files several seconds **after** the root kill (the worker finishes its in-flight tool call): re-check `git status` a minute later before restoring.

## Never rebuild in place under the live server

`npm run build` in `app/` rewrites `app/build/`, which the running 47190 server (`node scripts\start.mjs`, mode `build`) serves — its in-memory manifest then points at asset hashes that no longer exist until a restart (and a Windows restart is a hard kill that fails live runs and drops the in-process pi session). For gate builds, mirror `app/` to a temp dir (robocopy, excluding `node_modules`/`build`/`.svelte-kit`), junction `node_modules`, and build there; remove the junction with `rmdir` (no `/S`) before deleting the copy. Run the built `build/index.js` on a scratch port with `MONSTER_WORK_HOME=<temp>` and `MONSTER_NO_PROCESSOR=1` for visual checks.

Related: [[chief-auto-resurrection-re-dispatches-stale-items]].
