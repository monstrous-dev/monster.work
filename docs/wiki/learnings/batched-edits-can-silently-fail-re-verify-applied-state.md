---
type: Learning
title: Batched edits can silently fail — re-verify applied state
description: "During test writing, a batched edit to the labels test silently failed: the file kept old dirs even though the tool reported the batch applied. The failure only"
tags: [tooling, tests]
timestamp: "2026-12-10T12:48:54.334Z"
---

# Batched edits can silently fail — re-verify applied state

During test writing, a batched edit to the labels test silently failed: the file kept old dirs even though the tool reported the batch applied. The failure only surfaced later as confusing assertion mismatches.
