---
type: Learning
title: "/runs drawer design: one line per run"
description: The `/runs` page shows one line per run; a chevron on the run number opens a drawer with failure evidence, full reason, worker log tail (lazy-fetched on first e
tags: [ui, runs]
timestamp: "2026-12-10T11:00:10.889Z"
---

# /runs drawer design: one line per run

The `/runs` page shows one line per run; a chevron on the run number opens a drawer with failure evidence, full reason, worker log tail (lazy-fetched on first expand), receipt artifact, and a Raw session link. This avoids the old wall-of-mono output.
