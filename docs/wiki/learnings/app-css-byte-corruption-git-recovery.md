---
type: Learning
title: app.css byte corruption recurs — recover from a pre-7a937a2 commit
description: "`app/src/app.css` is vulnerable to silent byte-level corruption (periods/semicolons morphing into random letters, comment openers lost). It recurred on 2026-12-09 and this time the corrupted bytes were committed: every commit from `7a937a2` onward carries them, including a broken `@font-face` block. Recover from `daf4b55` (last clean) or earlier — NOT from HEAD."
tags: [css, recovery, git, corruption]
resource: app/src/app.css
timestamp: "2026-12-08T23:57:14.173Z"
---

# app.css byte corruption recurs — recover from a pre-7a937a2 commit

`app/src/app.css` is vulnerable to **silent byte-level corruption**: individual
characters (periods, semicolons, dashes) morph into unrelated letters with no
obvious cause — `monster.work` → `monsterhwork`, `;` → `r`, `-font-family` →
`/font-family`. First observed 2026-12-08 in a working copy.

## Recurrence (2026-12-08/09, chat-restyle round)

The corruption came back during the chat-transcript restyle round — and this
time **it was committed**. Git history status of `app/src/app.css`:

- `daf4b55` (project-picker fix) — **last clean commit**
- `7a937a2` (minimized sidebar) — **first corrupt commit**; ~179 corrupted
  lines across 5,281, including the header comment block and the first
  `@font-face` (Geist latin)
- every commit since (`6917011` … `46ee030`) plus the working tree carries it

The committed `@font-face` block is syntactically invalid CSS
(`/font-family: 'Geist';`, `cfont-style: normal;`, …), so the Geist latin
variable font silently stops loading — the app falls back to system fonts.
Treat any future app.css edit session as suspect until this is repaired.

## Recovery method

1. **Never recover from HEAD** — an earlier note said "restore from git HEAD
   (`7a937a2`)", but `7a937a2` is itself the first corrupt commit; that
   recovery seeded the corruption back in. Restore from the last *verified
   clean* commit instead (`git show daf4b55:app/src/app.css`), not whatever
   HEAD happens to be.
2. Re-apply only the intended round's deltas via precise edits rather than
   patching the damaged file.
3. Before committing an app.css change, scan for the signatures: `grep -n
   "monsterhwork\|^/font\|cfont-style" app/src/app.css` — any hit means
   corruption, stop and recover first.
