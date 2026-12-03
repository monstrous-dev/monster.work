---
type: Decision
title: "monster.work replaces chief as the primary dev-work intake on this machine (port 5190)"
description: "Cutover on 2026-12-03: chief (E:/plugins.monster/chief) was stopped via its own /chief-stop contract and monster.work took over port 5190 as the always-up primary intake — monster:// registered, Startup .vbs installed, server launched outside the session job."
tags: [monster.work, chief, cutover, always-up, port-5190, adr-0022]
timestamp: "2026-12-03T20:20:51.696Z"
---

# monster.work replaces chief as the primary dev-work intake on this machine (port 5190)

**Context.** Chief held port 5190 as the dev-work intake. ADR-0022 (`scripts/start.mjs`, `scripts/install-autostart.mjs` — referenced in code comments, no on-disk ADR file under docs/adr/) makes monster.work the always-up server: started at every Windows logon via a Startup-folder .vbs, safe to re-run (single-instance guard), clickable from the web via the registered `monster://` handler. The user wants monster.work to be the primary intake.

**Decision.** Cut over (done 2026-12-03):

1. Stop chief via its own contract — `/chief-stop` (lock-file pid, CommandLine verified, `taskkill /T /F` on that pid tree only); never a by-name Node kill.
2. Serve monster.work on `127.0.0.1:5190`, launched **via WMI** so it survives the launching pi session's job object (see the job-object learning), logging to `~/.monster.work/logs/server.log`.
3. Register `monster://` (install-launcher.mjs) and install the Startup .vbs (install-autostart.mjs).

**Alternatives rejected.**

- Keep chief on 5190 and run monster.work on another port — two parallel intakes; "primary" becomes meaningless.
- Keep chief as the always-up server — ADR-0022 is monster.work's contract; chief's parity build exists to be replaced by it.

**Consequences.**

- Chief's lock file still exists at `~/.chief/data/lock.json` (its pid is dead) — harmless, but anything reading it should not conclude chief is running.
- `npm run start` from an in-job pi session still yields a session-bound server; the WMI launch (or the logon .vbs) is the reliable path. Follow-up: port chief's `bin/serve.mjs` job-escape into start.mjs.
- The single-instance guard makes any second start a no-op that just opens the browser — duplicated starts are safe by construction.
