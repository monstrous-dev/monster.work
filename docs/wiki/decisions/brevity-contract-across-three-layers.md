---
type: Decision
title: Brevity contract across three layers
description: "Adopted a concise-transcript requirement that lands at three layers: (1) a brevity contract in the runner's system prompt (pi runs only — zeroshot stays byte-id"
tags: [prompts, transcript-format, runner]
timestamp: "2026-12-17T09:47:59.997Z"
---

# Brevity contract across three layers

Adopted a concise-transcript requirement that lands at three layers: (1) a brevity contract in the runner's system prompt (pi runs only — zeroshot stays byte-identical) mandating act-first, one-line progress, and fixed compact final-report format `## What changed · ## Verified how · ## Notes` (~120 words max); (2) tightened seed instructions for worker/reviewer/approval/delivery templates (reviewers end with verdict line + ≤3 one-line reasons); (3) live-tail bridge filtering tool calls to single short lines and keeping thinking out of the live tail.
