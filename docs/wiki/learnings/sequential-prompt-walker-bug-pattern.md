---
type: Learning
title: Sequential-prompt walker bug pattern
description: "The walker could fire prompts in parallel per session, causing 'already processing' failures. Fix: enforce sequential prompting per session with a queueing safe"
tags: [walker, concurrency]
timestamp: "2026-12-17T11:46:02.386Z"
---

# Sequential-prompt walker bug pattern

The walker could fire prompts in parallel per session, causing 'already processing' failures. Fix: enforce sequential prompting per session with a queueing safety net.
