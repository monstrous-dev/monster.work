---
type: Learning
title: Done-state UX audit ruleset for work item page
description: "Element-by-element review of the done-state work item page surfaced reusable verdicts:"
tags: [ux, done-state, work-item-page]
timestamp: "2026-12-17T18:09:07.214Z"
---

# Done-state UX audit ruleset for work item page

Element-by-element review of the done-state work item page surfaced reusable verdicts:
- Stale park wrapper copy ('run is paused until you decide') still appears in the run ledger row even after the Delivered card got the stripped worker-report treatment — copy fixes must be applied to ALL render sites of the same worker report (single source of truth).
- Post-delivery state issues: delivery select should be disabled when settled; 'Blocked by' card is permanent filler on done items and should be hidden; note composer is misgrouped inside the run ledger but lands in the Updates feed — move it to its destination.
