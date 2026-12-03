---
type: Learning
title: "Always-up server launched from a pi session dies with the session's job object — launch via WMI"
description: "A detached (nohup / detached: true) child of a pi session on this machine runs inside the session's Windows job object (IsProcessInJob=true) and dies when the session closes. To stand up the"
tags: [windows, job-object, wmi, detachment, monster.work, always-up]
timestamp: "2026-12-03T20:20:51.696Z"
resource: scripts/start.mjs
---

# Always-up server launched from a pi session dies with the session's job object — launch via WMI

A server spawned `detached: true` (or nohup'd) from inside a pi session on this machine is still assigned to the **session's Windows job object** (`IsProcessInJob=true`) and dies when the session's terminal closes — "detached" does not mean "survives".

**The recipe that works** (used for the 2026-12-03 cutover of monster.work on 127.0.0.1:5190):

- Launch via WMI: `Invoke-CimMethod Win32_Process Create` — the child is parented to `WmiPrvSE`, outside the job, so it survives the session.
- Pass the **user's full environment** through `Win32_ProcessStartup.EnvironmentVariables`; without it the child loses the user PATH and `node` / `zeroshot` are not found.
- Wrap as `cmd.exe /c node scripts/start.mjs >> log 2>&1` so stdout/stderr land in `~/.monster.work/logs/server.log`.

The Startup-folder `.vbs` (scripts/install-autostart.mjs) does **not** have this problem: it runs under explorer at logon, so there is no session job to inherit.

**Follow-up (not done):** `npm start` from an in-job pi session still yields a session-bound server. Chief's `bin/serve.mjs` job-escape could be ported into start.mjs.
