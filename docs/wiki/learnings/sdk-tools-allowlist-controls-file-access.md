---
type: Learning
title: SDK tools allowlist controls file access
description: "The pi SDK supports a `tools` allowlist on sessions; restricting `files` access is simply `tools: ['read','edit','write']` — cleaner than hand-rolling access ga"
tags: [pi-sdk, security]
timestamp: "2026-12-08T12:31:33.494Z"
---

# SDK tools allowlist controls file access

The pi SDK supports a `tools` allowlist on sessions; restricting `files` access is simply `tools: ['read','edit','write']` — cleaner than hand-rolling access gating.
