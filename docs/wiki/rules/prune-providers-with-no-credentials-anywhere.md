---
type: Rule
title: Prune providers with no credentials anywhere
description: When cleaning up `models.json`, a provider is safe to remove only if it has no `auth.json` entry, no env var set, and no reference in shell profiles or repos. L
tags: [pi, config, cleanup]
timestamp: "2026-12-16T08:22:07.242Z"
---

# Prune providers with no credentials anywhere

When cleaning up `models.json`, a provider is safe to remove only if it has no `auth.json` entry, no env var set, and no reference in shell profiles or repos. Local providers (e.g., `ollama`, `strata`) stay even when their servers are down if the user cycles those models. Archive stale `.bak*` files into `~/.pi/agent/_archive/` rather than deleting (they may contain old keys).
