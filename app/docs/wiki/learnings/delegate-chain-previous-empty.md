---
type: Learning
title: "delegate.chain: a {previous} placeholder in the FIRST step arrives as an empty string"
description: "Observed on the monster.work chief-parity build: a `delegate.chain` was dispatched with Stage B as its first link, its brief saying "read Stage A's report in {p"
tags: [pi, delegate, chain, orchestration, monster-work]
timestamp: "2026-12-03T19:57:46.908Z"
---

# delegate.chain: a {previous} placeholder in the FIRST step arrives as an empty string

Observed on the monster.work chief-parity build: a `delegate.chain` was dispatched with Stage B as its first link, its brief saying "read Stage A's report in {previous} first". Because nothing precedes the first step, `{previous}` was substituted with **nothing** — the worker received "read Stage A's report in  first", no path, and Stage A had never been dispatched at all (no file on disk).

Rules going forward:
- Put the producing step BEFORE the consuming step in `chain`; never use `{previous}` in the first link.
- When a brief depends on an artefact, name its **exact path** (e.g. `docs/reports/stage-a.md`) so a worker can verify it exists; an empty placeholder should read as a red flag.
- A worker that finds the referenced report missing should check the dispatch (session JSONL shows the chain) and then close the gap itself or stop early — here it built the missing server core and reported the deviation.
