---
type: Learning
title: Chief resurrection vector and terminal drop state
description: Chief (the autonomous worker service) has no Startup entry — its only resurrection vector was the **pi extension** (`chief.ts`, loaded from `~/.pi/agent/setting
tags: [devops, chief, decommission]
timestamp: "2026-12-04T04:12:31.940Z"
---

# Chief resurrection vector and terminal drop state

Chief (the autonomous worker service) has no Startup entry — its only resurrection vector was the **pi extension** (`chief.ts`, loaded from `~/.pi/agent/settings.json`): `ensureChiefRunning()` restarts chief whenever `/chief` or `chief_check` fires, probing 5190→5191 (monster.work now holds 5190). Removing that extension fully disables auto-restart.

To decommission chief safely: **stop the process first** (it may be actively running items against your repos — a live `running` item was found editing our app), then remove the extension, then drop items via chief's own semantics: `status='dropped'` is its sanctioned terminal state. A schema mismatch inside the drop transaction left `BEGIN` uncommitted — atomic, safe to retry.

Verification caveat: matching "chief" in a command line is not proof (pid 67880 was an unrelated pi session mentioning chief in a prompt; port 5199 was a bare `node index.js`). Never kill unverified processes.
