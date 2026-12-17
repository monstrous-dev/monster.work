---
type: Decision
title: UI offers only engine-wired delivery levels (pr/ship stay stubbed out of the picker)
description: **Decision (UX honesty pass, 2026-12-04 — accepted).** The delivery picker and gate copy may never promise what the engine cannot do. `delivery.ts` has `STUB_LE
tags: [ux, delivery, honesty, gates]
resource: app/src/lib/server/delivery.ts
status: accepted
supersedes: "[]"
timestamp: "2026-12-17T11:46:48.864Z"
---

# UI offers only engine-wired delivery levels (pr/ship stay stubbed out of the picker)

**Decision (UX honesty pass, 2026-12-04 — accepted).** The delivery picker and gate copy may never promise what the engine cannot do. `delivery.ts` has `STUB_LEVELS = {pr, ship}` — approved-and-committed locally, but no adapter ships the work. The UI now:

- offers only `DELIVERY_WIRED` (leave-local, push) in the item's delivery select (`format.ts`); an API-set stub level stays visible as a disabled option ("no adapter in this build");
- states per level what Approve does (`deliveryGateDetail`): push = "commits the project's working tree and pushes to its upstream"; stubs say plainly that nothing leaves the machine;
- the intake/copy no longer claims "push, pull request and ship" wait for approval.

Alternatives: implement a pr/ship adapter now (rejected — no GitHub/OAuth surface yet, big scope), or keep the options with warnings (rejected — a chooser that offers dead ends pulls the UX off real life).

Consequences: engine untouched (types + API still accept stub levels, chief's `stub: true` precedent intact); adding a real adapter = append to DELIVERY_WIRED + one detail line. E2E asserts the picker shows exactly 2 options and that push approval runs real git against a scratch repo.

**0.13.0 note:** the gate itself gained a second path — `approveItem`/`rejectItem` in delivery.ts consult `graphGateFor(item.id)` first, so a paused pi graph walk resumes and its own delivery node delivers (never the adapter twice); classic runs still go through `deliver()`. `rejectItem` is now async: rejecting a paused walk settles that run failed with the person's note. The picker-honesty rule above is unchanged and still holds (`STUB_LEVELS` = pr/ship).

**0.15.1 note:** approving across a restart got a third guarantee — when the walker is gone (a run parked at `review`, server restarted, then Approve), the gate-less fallback also settles the parked run row (`status='done'`), so the ledger can't show `review` forever (run #22). Reject paths unchanged.
