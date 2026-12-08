---
type: Artifact
title: spec-fields.ts composer
description: "Pure module composing the filing form's structured fields — **Goal / Requirements / Criteria** — into markdown spec sections (`## Goal`, `## Requirements`, `## "
tags: [spec, forms, llm-input]
timestamp: "2026-12-08T15:24:27.444Z"
---

# spec-fields.ts composer

Pure module composing the filing form's structured fields — **Goal / Requirements / Criteria** — into markdown spec sections (`## Goal`, `## Requirements`, `## Criteria`). This is the canonical shape the LLM later reads to draft a title and description for a work item.

Demo backlog items are authored in the same shape, and an empty title falls back to the goal's first words. Unit-tested in isolation from the UI.
