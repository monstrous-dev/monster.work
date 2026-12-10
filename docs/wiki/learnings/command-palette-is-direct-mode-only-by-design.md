---
type: Learning
title: Command palette is direct-mode only by design
description: The `/` composer palette exists only in direct mode; the managed conductor has no server-side command table, so exposing the palette there would advertise comma
tags: [direct-workbench, palette]
timestamp: "2026-12-10T13:19:03.301Z"
---

# Command palette is direct-mode only by design

The `/` composer palette exists only in direct mode; the managed conductor has no server-side command table, so exposing the palette there would advertise commands that don't exist. Managed-side commands would need backend support first.
