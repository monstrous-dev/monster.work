---
type: Learning
title: chief_check resurrects chief, re-runs stale items
description: Calling chief_check (or later, harness hooks with no call at all) can start E:\plugins.monster\chief\bin\serve.mjs via WMI on port 5191; its processor re-runs already-completed Stage items as zeroshot runs on the repo. Stop only via lock.json pid + taskkill /PID.
tags: [chief, zombie-process, wmi, windows, taskkill]
timestamp: "2026-12-03T21:08:26.994Z"
---

# chief_check resurrects chief, re-runs stale items

Calling `chief_check` (contract: "ensures the Chief is running (starts it if needed)") — and, later, harness hooks with no explicit call at all — can **start chief's server on this machine**: `E:\plugins.monster\chief\bin\serve.mjs` gets launched via WMI (parent `WmiPrvSE`) on **port 5191 when 5190 is taken**. Its processor then re-dispatches already-completed Stage B/C items (`queueDepth 9`) as zeroshot runs with cwd `E:/monster.work/app`, silently rebuilding `build/` and editing files under the repo.

Symptoms seen during Stage D: unexpected rebuild of `app/build/`, files changing, runs attributed to items long settled.

Stop it only through its own contract, never a name-based hunt: read chief's `lock.json` for the pid, verify the pid's command line matches serve.mjs, then `taskkill /PID <pid> /T /F`. (Global rule: never kill Node by name — pi and orca run on Node.)
