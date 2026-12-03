---
type: System Overview
title: Overview
description: What this project contains and its structure.
timestamp: "2026-12-03T12:33:46.031Z"
---

# Overview

This is a freshly bootstrapped workspace. As of this snapshot it contains **no
application code, no package manifest, no README, and no git history** — only
the agent knowledge bundle at `docs/wiki/`, agent session state under `.pi/`,
and a `.wiki_ignore` file. This document describes what actually exists; as the
project takes shape it should be rewritten to describe the real codebase.

The substantive content today is `docs/wiki/`, an OKF (Open Knowledge Format)
wiki. It holds this overview, a glossary, a per-file tree under
`architecture/`, and reference templates under `pages/` for documenting
concepts, entities, and artifacts. The wiki is the authoritative index of the
project: every session's system prompt injects `overview.md`, `index.md`, and
`memory.md`, so keeping those three current is the maintenance priority.

The workspace is driven by the **pi** coding agent harness. `.pi/todos/` is pi's
per-project session state directory (currently empty), and `.wiki_ignore`
excludes paths from wiki staleness detection — wiki edits themselves
(`docs/wiki/`) plus conventional build/dependency/cache directories such as
`node_modules/` and `dist/`.
