---
type: Learning
title: Command palette is direct-mode only by design
description: The `/` composer palette exists only in direct mode; the managed conductor has no server-side command table, so exposing the palette there would advertise comma
tags: [direct-workbench, palette]
timestamp: "2026-12-11T10:55:22.504Z"
---

# Command palette is direct-mode only by design

The `/` composer palette exists only in direct mode; the managed conductor has no server-side command table, so exposing the palette there would advertise commands that don't exist. Managed-side commands would need backend support first.

Key behavior (0.6.3, 2026-12-10): picking a command with **Enter runs it at once** — `/new` +
Enter gives the fresh session instantly, no second keystroke. **Tab** still completes into the
composer, for commands that take arguments (`/resume <id>`, `/rename <name>`, `/model <query>`).
