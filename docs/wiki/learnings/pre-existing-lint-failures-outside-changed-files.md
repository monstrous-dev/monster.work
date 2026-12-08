---
type: Learning
title: Pre-existing lint failures outside changed files
description: The repo fails prettier/eslint at HEAD in `work-type-graphs/`, `prose/`, and `wiki.js` — these failures predate unrelated changes. When verifying lint, scope ch
tags: [lint, prettier, eslint]
timestamp: "2026-12-08T11:25:42.125Z"
---

# Pre-existing lint failures outside changed files

The repo fails prettier/eslint at HEAD in `work-type-graphs/`, `prose/`, and `wiki.js` — these failures predate unrelated changes. When verifying lint, scope checks to the files you touched and note pre-existing failures rather than treating repo-wide lint as a gate.
