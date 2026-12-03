---
type: Glossary
title: Glossary
description: Key terms for this project.
timestamp: "2026-12-03T12:33:46.031Z"
---

# Glossary

This workspace has no application code yet, so the current vocabulary is the
wiki/harness terminology itself. Project-domain terms should be added here as
they are introduced.

| Term | Definition |
|------|------------|
| OKF | Open Knowledge Format — the file layout used by `docs/wiki/`: Markdown files with YAML frontmatter (`type`, `title`, `description`, `timestamp`) plus cross-links. |
| OKF concept | One self-contained Markdown page in `docs/wiki/` describing a single fact, decision, entity, or artifact. |
| `docs/wiki/` | The project's knowledge wiki; the authoritative index of the codebase and the injected context for every agent session. |
| Injected surfaces | The three always-loaded wiki files — `overview.md`, `index.md`, `memory.md` — that every session's system prompt carries. |
| Wikilink | A cross-link between concepts (e.g. `[[id]]` or relative Markdown links); broken targets are flagged as lint warnings. |
| `.wiki_ignore` | Root-level exclude list for wiki staleness detection (e.g. `docs/wiki/` itself, `node_modules/`, `dist/`). |
| Staleness | A wiki footer shown when tracked project files changed after the last `wiki_mark_synced`. |
| `wiki_mark_synced` | Operation that clears the staleness footer and regenerates `index.md` and `memory.md` digests. |
| pi | The coding-agent harness driving this workspace; its per-project state lives under `.pi/`. |
| Session state | pi's per-project data under `.pi/todos/` (empty today); ephemeral runtime state, excluded from the wiki. |
