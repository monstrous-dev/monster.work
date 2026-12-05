---
type: Learning
title: Prettier must exclude the runtime e2e ledger
description: Prettier's repo-wide scan choked on `e2e/.ledger` (the throwaway runtime ledger directory created by the E2E server boot). It needs an explicit ignore entry to 
tags: [tooling, prettier, e2e]
timestamp: "2026-12-04T15:23:28.849Z"
---

# Prettier must exclude the runtime e2e ledger

Prettier's repo-wide scan choked on `e2e/.ledger` (the throwaway runtime ledger directory created by the E2E server boot). It needs an explicit ignore entry to keep lint clean.
