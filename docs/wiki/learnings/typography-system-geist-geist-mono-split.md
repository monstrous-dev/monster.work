---
type: Learning
title: "Typography system: Geist + Geist Mono split"
description: The app uses two self-hosted variable fonts via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (OFL-1.1, latin/latin-ext, no CDN), wired to 
tags: [frontend, typography, design-system]
timestamp: "2026-12-08T22:44:56.609Z"
---

# Typography system: Geist + Geist Mono split

The app uses two self-hosted variable fonts via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (OFL-1.1, latin/latin-ext, no CDN), wired to `--font-sans` and `--font-mono` CSS variables.

The governing convention: **Geist for prose, Geist Mono for anything the machine said or measured.** Mono classes (`.kicker`, `.ui-num`, `.ui-badge`, `.ui-table th`, `.mono`, `.chat-runlog`, etc.) cover kickers, counts, statuses, paths, logs, and date stamps; Geist covers body text, titles, buttons, and chat bodies. Both are variable-weight (100–900).
