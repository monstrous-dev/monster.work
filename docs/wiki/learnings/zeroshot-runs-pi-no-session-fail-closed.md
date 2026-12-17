---
type: Learning
title: Zeroshot runs pi with --no-session and fail-closed resume
description: `@the-open-engine/zeroshot`'s pi adapter (`lib/agent-cli-provider/adapters/pi.js`) spawns `pi` as a one-shot subprocess with hardcoded `--mode json --no-session
tags: [zeroshot, pi]
timestamp: "2026-12-17T08:56:41.361Z"
---

# Zeroshot runs pi with --no-session and fail-closed resume

`@the-open-engine/zeroshot`'s pi adapter (`lib/agent-cli-provider/adapters/pi.js`) spawns `pi` as a one-shot subprocess with hardcoded `--mode json --no-session --no-skills --no-prompt-templates --no-context-files --no-approve`. It throws on any `resumeSessionId`/`continueSession` ("task-owned identity boundary"), so every graph node starts fresh and **no pi session files are ever created** (verified: nothing in `~/.pi/agent/sessions` for runs #9/#10).
