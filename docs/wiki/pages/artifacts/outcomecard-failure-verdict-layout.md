---
type: Artifact
title: OutcomeCard failure verdict layout
description: "`OutcomeCard.svelte` now renders failures as: mono meta row (`RUN #9 · 5M 26S`) → cause sentence → recap one-liner → extracted **Next step** (via new `recapSect"
tags: [frontend, failure-ui]
timestamp: "2026-12-17T08:14:22.639Z"
---

# OutcomeCard failure verdict layout

`OutcomeCard.svelte` now renders failures as: mono meta row (`RUN #9 · 5M 26S`) → cause sentence → recap one-liner → extracted **Next step** (via new `recapSectionSentence` helper in `prose.ts`) → Retry run as the sole primary action. Covered by new unit tests.
