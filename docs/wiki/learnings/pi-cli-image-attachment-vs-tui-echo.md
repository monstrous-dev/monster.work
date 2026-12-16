---
type: Learning
title: Pi CLI image attachment vs TUI echo
description: "Image attachment in Pi works regardless of `settings.json` → `terminal.showImages: false` — that setting only controls whether the TUI echoes images back on scr"
tags: [pi-extension, config]
timestamp: "2026-12-16T08:25:12.657Z"
---

# Pi CLI image attachment vs TUI echo

Image attachment in Pi works regardless of `settings.json` → `terminal.showImages: false` — that setting only controls whether the TUI echoes images back on screen. In the CLI, attach images via `@path/to/image.png`.

Model image support is enabled per-model in `~/.pi/agent/models.json` by setting `input: ["text","image"]`; verify with `pi --list-models` (image column) and an end-to-end `pi -p --model ... @img.png` test rather than raw API calls.
