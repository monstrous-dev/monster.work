---
type: Learning
title: "Gate bypass: Execute card offers 'Run with zeroshot' while classification pending"
description: The item page's Execute card presents a 'Run with zeroshot' primary action even when the item's classification is still pending, creating a real product path ar
tags: [gate, product-bug, ux]
resource: app/src/lib/client/next-action.ts
timestamp: "2026-12-06T09:02:33.455Z"
---

# Gate bypass: Execute card offers 'Run with zeroshot' while classification pending

The item page's Execute card presents a 'Run with zeroshot' primary action even when the item's classification is still pending, creating a real product path around the human-in-the-loop gate. The intended single decision on that screen is Confirm/Classify; a second black primary (Run) violates Prägnanz and duplicates the decision surface.

Fix is structural (remove/gate the Run action until classification resolves), not CSS.

**Resolved (gauntlet rounds 1–3, 2026-12-04):** `app/src/lib/client/next-action.ts` now derives ONE `nextActionFor(item)` per status, and the item page renders exactly that one figure — captured/classifying → the Classification panel's Confirm with **no Execute card at all**; queued → "Run with zeroshot" on the Execute card; running → the live state; done → no primary, "Run again" as an outline inside the Item card. Never two solid primaries on one screen, never a disabled button.
