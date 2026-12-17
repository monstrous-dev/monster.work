---
type: Learning
title: Parallel Orca sessions sharing a git checkout can revert uncommitted work
description: Another "dev-work intake" Orca session ran `git checkout .`-class revert + rebuild against the shared checkout, silently wiping tracked-but-uncommitted edits (g
tags: [git]
timestamp: "2026-12-17T14:56:33.541Z"
---

# Parallel Orca sessions sharing a git checkout can revert uncommitted work

Another "dev-work intake" Orca session ran `git checkout .`-class revert + rebuild against the shared checkout, silently wiping tracked-but-uncommitted edits (gate redesign, changelog heading) while untracked files (AGENTS.md, spec) survived. HEAD never contained the lost work, which is the tell. **Rule: commit immediately after completing a redesign** — don't leave significant edits uncommitted while other sessions share the working tree.
