---
type: Learning
title: Canvas replay reads the ledger, not the session file
description: The 0.6.4 fix for a stale canvas after `/new`: the session FILE is the transcript — a cold session replays readSessionTranscript (full fidelity, same as /resume), and a /new'ed row (no session file) replays ledger turns cut at the last 'session'-kind boundary marker. Before the fix the replay read the whole row ledger and resurfaced the previous conversation.
tags: [canvas, replay, direct, bugfix]
resource: app/src/lib/server/direct.ts
timestamp: "2026-12-15T12:30:00.000Z"
---

# Canvas replay reads the ledger, not the session file

**The bug (found 0.6.2 era, fixed in 0.6.4):** after `/new` swapped the row's session file, the
cold replay read the row's WHOLE `project_events` ledger and resurfaced the previous
conversation on the fresh canvas.

**The shipped fix (0.6.4):** the session file IS the transcript — a cold session replays
`readSessionTranscript` (`session-store.ts`) for full fidelity, exactly what a `/resume` pick or
restart shows. A row WITHOUT a session file (brand-new or `/new`'ed) replays its ledger turns
**cut at the last `session`-kind event** — `/new` writes that boundary marker before the first
turn of the fresh conversation, and the replay stops there (the marker was an unused event kind
before).
