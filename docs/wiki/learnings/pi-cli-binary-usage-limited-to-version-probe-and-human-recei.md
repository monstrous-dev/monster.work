---
type: Learning
title: pi CLI binary usage limited to version probe and human receipts
description: "The `pi` CLI binary appears in only two code paths: `capabilities.ts` spawns it via `probeVersion('pi')` solely to display its version, and `session-terminal.ts"
tags: [pi, runtime]
timestamp: "2026-12-17T16:23:49.476Z"
---

# pi CLI binary usage limited to version probe and human receipts

The `pi` CLI binary appears in only two code paths: `capabilities.ts` spawns it via `probeVersion('pi')` solely to display its version, and `session-terminal.ts` hands humans the command `pi --session <file>` to open run receipts. No work-run code path spawns the CLI.
