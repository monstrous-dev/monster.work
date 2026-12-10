---
type: Learning
title: Settle contract quirk marks successful runs as failed
description: The harness requires a closing `VALIDATION_RESULT` block to settle a run. Workers that complete the work (29 tests green, tsc clean) but omit that block get ret
tags: [monster.work, harness, settlement-contract]
timestamp: "2026-12-10T08:39:44.428Z"
---

# Settle contract quirk marks successful runs as failed

The harness requires a closing `VALIDATION_RESULT` block to settle a run. Workers that complete the work (29 tests green, tsc clean) but omit that block get retried 3x and marked `MAX_ITERATIONS_REACHED`/failed. Resume did not fix it — the quirk is behavioral, not a missing profile config (the profile already mentions the settle contract 5 times).

## Diagnosis (AC1, 2026-12-10 — why pi sessions settle without the closing block after long work)

Ground truth: run silent-river-39 (item 2b8523bc, tinykv), receipt `outcome: "task_failure", code: "structured_output_invalid", kind: "declared_failure"`, 29 tests green in the trace.

1. **Instruction position.** zeroshot's pi adapter appends the only settlement demand (`## OUTPUT FORMAT (CRITICAL - REQUIRED)` + schema, from `appendJsonSchemaPrompt` in `src/agent-cli-provider/schema.ts`) at the very END of the context. After a long agentic session the final assistant message follows the last working turn, not the bottom-of-context instruction — that is the demand that gets dropped when the model "wraps up" in prose.
2. **Contradictory instruction from monster.work itself.** `composeSpec` ended every spec.md with `## Instructions: Finish with a short summary of what changed and how it was verified.` — a direct prose-finishing order that fights the appended JSON demand (verified in `~/.monster.work/items/2b8523bc-eec1-4f38-981e-3996d7fce0cc/spec.md`).
3. **Nothing at the top of the task.** Neither the spec nor the bundled profile prompts (feature/bugfix/chore) stated the settlement contract at the top — the only position that survives long contexts.
4. **Retry amplification.** On the miss, zeroshot re-runs the agent (structured-output recovery + cluster retries, each re-doing work), then marks the run failed; a resume burns MAX_ITERATIONS the same way (`Pi settled without a valid assistant message_end`, from `src/agent/output-extraction-pi.js` — the pi stream reached `agent_settled` without a valid assistant `message_end`).
5. **No honest fallback.** monster.work's `classifyRun` mapped every non-zero exit to `failed`, so verified work was recorded as a work failure and stranded in the tree.

## Fix (2026-12-10, this repo)

- **AC2** — the settlement contract is now stated at the TOP of the task (composeSpec's `## Settlement contract (read first)` block, before the spec body) and re-stated in the instructions (the prose-fighting wording is gone); every bundled-profile agent prompt (worker + validator) opens with the same short settlement block, so it survives long contexts at both ends of the prompt.
- **AC3/AC4** — `classifyRun` (receipt.ts) detects settlement misses (`structured_output_invalid` / `missing_json` / `MAX_ITERATIONS_REACHED` in receipt codes or trace) and, when the trace shows the cluster's own verification green (test summaries with a passed count, no FAIL/failed evidence), settles the run as **done with a warning**: the receipt carries an honest `warning` field and the summary says the block was missed. A settlement miss without green evidence stays failed, labelled as the contract miss.
- **AC1** — the warning flows into the run recap (collectFacts/recapRequest/deterministicRecap state it); this learning is the written diagnosis.

## Timeout variant (defined 2026-12-10, not yet wired)

`receipt.ts` also defines `TIMEOUT_WARNING` and `TIMEOUT_VERDICT` — the rope-expired sibling of
the same honesty: a run whose time rope expired while the cluster kept looping, but whose trace
shows the work verified, is meant to settle as done-with-warning ("the run rope expired while the
cluster looped — classified as a pass with a warning because the run trace shows the work
verified"). As of 2026-12-10 the constants are defined but not consumed: `startZeroshotRun` still
classifies a `timedOut` run as failed with "timed out after N min". Wiring them into the timeout
branch is the pending follow-up — until then, do not claim timeout-as-pass behavior.
