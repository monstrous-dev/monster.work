---
type: Learning
title: Done-state UX audit ruleset for work item page
description: "Element-by-element review of the done-state work item page surfaced reusable verdicts — all shipped in 0.16.2:"
tags: [ux, done-state, work-item-page]
timestamp: "2026-12-17T18:50:15.842Z"
---

# Done-state UX audit ruleset for work item page

Element-by-element review of the done-state work item page surfaced reusable verdicts — all shipped in 0.16.2:

- **Stale park wrapper copy** ('run is paused until you decide') still appeared in the run ledger row after the Delivered card got the stripped worker-report treatment. Lesson: copy fixes must be applied to ALL render sites of the same worker report (single source of truth). Fixed by folding the strip into the shared `workerReportFrom` helper in `prose.ts`, used by the Delivered card, the ledger rows and the feed headline — and 0.16.2 stops the wrapper at the source: the park receipt now carries the worker's report only.
- **Post-delivery quiet state**: delivery select is read-only when settled; the 'Blocked by' card and the SFE assignment line hide once an item is done (nothing can block or assign it anymore).
- **Note composer grouping**: it sat inside the run ledger implying "a note about this run"; it moved to the Updates card in the sidebar, beside the feed it feeds.
