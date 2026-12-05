---
type: Rule
title: Format only touched files, not the repo
description: When running the gate, apply prettier/eslint fixes only to files modified in the current turn. The repo has ~25 pre-existing prettier-drift files and ~6 old esl
tags: [lint, prettier, hygiene]
timestamp: "2026-12-04T23:49:12.193Z"
---

# Format only touched files, not the repo

When running the gate, apply prettier/eslint fixes only to files modified in the current turn. The repo has ~25 pre-existing prettier-drift files and ~6 old eslint errors (markdown.ts, prose.ts, etc.); reformatting the whole repo pollutes the diff and mixes unrelated changes.
