---
type: Learning
title: Session transcript needs a live resolver; receipt only exists at settle
description: "`/session` was zeroshot-bound: the run receipt (containing the session file path) only exists after settle, so no transcript rendered during a live run. Fix wir"
tags: [session, pi, run-support]
timestamp: "2026-12-17T14:56:33.689Z"
---

# Session transcript needs a live resolver; receipt only exists at settle

`/session` was zeroshot-bound: the run receipt (containing the session file path) only exists after settle, so no transcript rendered during a live run. Fix wired a live resolver through the existing sink pattern in `run-support.ts`; the pi SDK exposes `sessionFile` as a **string property**. `readSessionTranscript(file)` already parses pi JSONL.
