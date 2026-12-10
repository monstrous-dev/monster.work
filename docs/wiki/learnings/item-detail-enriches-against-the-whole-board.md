---
type: Learning
title: Item detail enriches against the whole board
description: `getWorkItemDetail` in `app/src/lib/server/workitems.ts` must enrich the item against the whole live board (`enrichBoard(readItems(database))`), never against a
tags: [workitems, enrichment, blocked, gotcha]
resource: app/src/lib/server/workitems.ts
timestamp: "2026-12-10T11:12:41.705Z"
---

# Item detail enriches against the whole board

`getWorkItemDetail` in `app/src/lib/server/workitems.ts` must enrich the item against the whole live board (`enrichBoard(readItems(database))`), never against a single-item list.

Why: `enrichBoard` derives `blocked` from the blocker's status (its byPublicId lookup) and `blocking` from whoever waits on this item. A single-item list can never produce either field, so before the fix an item's own page (`/work/<publicId>`) could contradict its Inbox row — showing no `blocked` urgency while the board flagged it.

Cost note: this makes detail fetches O(board) — fine at mailbox scale, worth remembering if the ledger ever grows large (the whole active board is enriched per detail view).
