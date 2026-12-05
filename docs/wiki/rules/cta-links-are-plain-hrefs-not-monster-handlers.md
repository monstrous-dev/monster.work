---
type: Rule
title: "CTA links are plain hrefs, not monster:// handlers"
description: "The 'Launch the app' button is a plain link to app.monster.work (carrying the pairing handoff). Do not reintroduce a monster:// custom-protocol handler — it was"
tags: [cta, frontend]
timestamp: "2026-12-05T11:13:48.943Z"
---

# CTA links are plain hrefs, not monster:// handlers

The 'Launch the app' button is a plain link to app.monster.work (carrying the pairing handoff). Do not reintroduce a monster:// custom-protocol handler — it was explicitly removed in commit 0b2c8ab when consolidating to a single CTA.
