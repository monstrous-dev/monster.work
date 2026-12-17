---
type: Artifact
title: Feature session pi runtime doc
description: "`/monster-docs` generated a product spec: "Hydra: how a feature session runs on the pi runtime" at `.monster/monster-docs/feature-pi-session/doc.json` → `doc.ht"
tags: [monster-docs, pi-runtime, feature-session, hydra]
timestamp: "2026-12-17T09:36:31.683Z"
---

# Feature session pi runtime doc

`/monster-docs` generated a product spec: "Hydra: how a feature session runs on the pi runtime" at `.monster/monster-docs/feature-pi-session/doc.json` → `doc.html` (65.5KB, self-contained, gitignored under `.monster/`). It documents the embedded-pi-runtime design: no subprocess/stdout scraping; the runtime walks the feature graph itself, each node is a persisted pi session (worker continuing, reviewers fresh-context), verdict contract, repair cap ≤2, ceiling-via-cancel, live Terminal/Chat view, leave-local delivery. Notes this is design-ahead-of-code: the generic graph walker is in-flight (TODO-f178fd64), sequenced after the Phase 2 ship.
