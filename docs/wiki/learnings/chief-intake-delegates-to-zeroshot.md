---
type: Learning
title: Chief intake filed for tracking delegates the task to a zeroshot cluster — a second writer on the same files
description: What happened (2026-12-04, gauntlet r3 builder)
tags: [chief, gauntlet, zeroshot, concurrent-writers, chief-first]
timestamp: "2026-12-04T11:53:52.138Z"
---

# Chief intake filed for tracking delegates the task to a zeroshot cluster — a second writer on the same files

## What happened (2026-12-04, gauntlet r3 builder)

The chief-first rule says: file the work via `POST /api/intake` with `provenance: "pi-session"`, then link with `chief_check`. The link step is tracking-only, but **the chief's processor treats every intake as executable work**: within ~8 minutes it classified the item (junior-conductor → planner) and started run #52, a zeroshot cluster (`watcher.js <cluster> E:\monster.work` + a headless `pi --mode json` worker) that began editing the SAME files the filing session was editing, from its own 21-step plan.

Symptoms: `app.css` changed under the session (selectors the session never wrote), mixed LF/CRLF inside one file, a measurement script in `C:/Users/PTW/ego/gestalt-r3/` overwritten by a different one.

## How to recognise it

- `Get-CimInstance Win32_Process | Where CommandLine -match 'zeroshot|<repo path>'` shows a `task-lib\watcher.js` whose parent is gone and a `pi … cli.js --mode json` child whose prompt names "Chief work item - run #N".
- `GET :5190/api/harness` shows NO live run (it is not monster.work's ledger).

## How to stop it safely

1. `POST http://127.0.0.1:3000/api/work/<publicId>/engine {"action":"stop","note":"…"}` — marks the run stopped and returns the item to **queued**, which the chief's processor will auto-start again.
2. `POST …/api/work/<publicId>/drop` immediately after — the item leaves the pipeline (dropped, readable, never run). The link stays valid (`GET /work/<id>` is still 200).
3. The engine only kills PIDs it recorded. The zeroshot **watcher is an orphan** (its spawning shell exited) and survives the stop — it and its worker keep editing. Identify the watcher PID by command line (`watcher.js <cluster> <repo>`), verify the worker's command line names the run, then `taskkill /PID <watcher> /T /F` — that one tree only (the worker had ~35 child shells). Never by name.
4. Diff the worker's plan against your own before continuing: it will have half-applied its own edits (it deleted rules it misread, added `min-height: 0` / `max-height: 32px`, wrote LF into CRLF files).

## Rule for next time

A session that will do the work itself must still file + link (the rule is hard), but must **expect delegation** and treat the item as tracking-only the moment it is linked: either drop it right after `chief_check` succeeds (the link is validated by the GET, not by the item staying open), or watch for the watcher process during the first ten minutes. Filing with `grill: false` does not prevent the run.

Related: [[monster-work-intake-auto-runs-a-zeroshot-cluster]] (the same pipeline on the monster.work side), [[chief-auto-resurrection-re-dispatches-stale-items]].
