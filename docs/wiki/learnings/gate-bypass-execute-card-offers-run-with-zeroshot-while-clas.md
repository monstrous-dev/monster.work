---
type: Learning
title: "Gate bypass: Execute card offers 'Run with zeroshot' while classification pending"
description: The item page's Execute card presents a 'Run with zeroshot' primary action even when the item's classification is still pending, creating a real product path ar
tags: [gate, product-bug, ux]
timestamp: "2026-12-04T10:33:33.924Z"
---

# Gate bypass: Execute card offers 'Run with zeroshot' while classification pending

The item page's Execute card presents a 'Run with zeroshot' primary action even when the item's classification is still pending, creating a real product path around the human-in-the-loop gate. The intended single decision on that screen is Confirm/Classify; a second black primary (Run) violates Prägnanz and duplicates the decision surface.

Fix is structural (remove/gate the Run action until classification resolves), not CSS.
