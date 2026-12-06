---
type: Learning
title: "A 9/9 visual language can score 7/18 on Gestalt: perception ≠ styling"
description: Two gauntlet loops on the same app taught two different lessons. The **Midday loop** (20 rounds) scored *visual language* against a reference product — tokens, 
tags: [design, gestalt, ux, monster.work, method]
resource: docs/design/gestalt-ux-bar.md
timestamp: "2026-12-06T09:02:33.455Z"
---

# A 9/9 visual language can score 7/18 on Gestalt: perception ≠ styling

Two gauntlet loops on the same app taught two different lessons. The **Midday loop** (20 rounds) scored *visual language* against a reference product — tokens, chips, type, shell — and got to 9/9/9. The **Gestalt audit** run immediately after scored **7/18**. A perfect visual language can still fail perception:

- **Similarity, not styling, is what makes a primary a primary.** The gate screen had two solid-black buttons ("Confirm — queue for a run" and the rail's "Run with zeroshot") — identical weight on a one-decision screen, and the second bypassed the gate. The law's own failure clause: "the ONE different thing" no longer marks the thing that matters. The fix is a product decision (one `nextAction` derivation per status), not CSS.
- **Prägnanz is redundancy AND contradiction.** The processor's state was told three times per screen (top strip, rail module, bottom module) and twice contradictorily — an `idle` chip beside the word "Armed". Retire the synonym; say each state once, where it belongs.
- **An ignore-list outshouts the work when every row is a bordered box.** The conductor's "need nothing (11)" owned 75% of the screen at the same weight as the 3 decisions. Collapse the ignore-list to one line; let the model be told to lead with what needs the person.

**Method:** write the bar down first (`docs/design/gestalt-ux-bar.md`: nine laws with "passes when…" and the five dev jobs), score each law 0/1/2 with evidence against it, and rank fixes product-first (what the screen SAYS) before perception cleanup (how it groups). Critics misread at downscale — verify in the DOM before fixing.
