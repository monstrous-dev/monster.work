---
type: Learning
title: Plugins can't ship slash-prompts; templates live in ~/.pi/agent/prompts/
description: pi plugins cannot natively provide slash-command prompt templates — the plugin `commands` block only runs CLIs. To ship a `/annotate`-style entry point, install
tags: [pi, plugin, prompts]
timestamp: "2026-12-06T09:47:13.862Z"
---

# Plugins can't ship slash-prompts; templates live in ~/.pi/agent/prompts/

pi plugins cannot natively provide slash-command prompt templates — the plugin `commands` block only runs CLIs. To ship a `/annotate`-style entry point, install a prompt template file into `~/.pi/agent/prompts/` separately, alongside the plugin (which carries the skill/docs).
