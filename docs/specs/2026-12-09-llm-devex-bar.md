# The DX bar — driving monster.work to a 9/10 developer experience

**Date:** 2026-12-09 · **Status:** the gauntlet's scoring contract · **Inputs:** docs/research/2026-12-09-llm-devex/1–3 (Claude Code/Codex/Devin/Langfuse/spec-kit/Red Hat research)

## What is scored

The end-to-end experience of a developer running a real project **through monster.work**: file work → classify → spec → zeroshot run → verify → delivery gate → deliver, across managed (Chief) and direct (pi) sessions, on all surfaces (intake mailbox, home chat, per-item chat, work types, runs ledger, board, settings).

## The comparable bar (gauntlet reference)

Named + fetchable, per the gauntlet-loop rules: **the same feature driven through Claude Code's documented workflow** (plan-as-file → implement → verify loop → diff review) and, where fetchable, **Codex CLI's** (sandbox + approval policy). The critic compares the monster.work experience against that reference directly — artifacts: the session transcripts, run ledgers, gate decisions, and the resulting code/tests from both runs. Blind labels, binary judgment, biggest gap ranked first.

## Dimensions (each 0–10)

### D1 — Filing & specs (spec-driven)
Anchors: **2** = free-text vibes, no acceptance criteria, agent guesses. **5** = title + goal + rough criteria, no completeness gate. **8** = structured spec (what/why, measurable acceptance criteria, constraints), ambiguities marked `[NEEDS CLARIFICATION]` instead of guessed, a sharpen/grill pass available, and a completeness check before execution. **10** = spec is the source of truth — the run's plan is generated from it, a stranger could implement from the spec alone (spec-kit/Anthropic stranger-test), and edit-before-run is cheap.
Checkable: acceptance criteria testable; no guessing; spec survives a stranger-test; sharpening exists and works.

### D2 — Classification & routing (risk-based)
Anchors: **2** = everything runs the same way. **5** = manual profile pick, no guidance. **8** = risk-based routing: trivial reversible work runs unattended with tests as the check; risky work (multi-file, API/migrations) is routed to plan-then-approve; the work-type choice is visible and correctable before the run. **10** = routing learns from corrections and the proposal explains *why* this work type.
Checkable: proposal states work type + rationale; developer can override pre-run; feature/bugfix/chore/default all reachable.

### D3 — Running & live progress
Anchors: **2** = fire and pray; no live state. **5** = a status word, no detail. **8** = "what is it doing right now?" answerable live from a surface (run chips, status line, attachable log tail) without digging through files. **10** = progress reads like Devin's worklog — per-step retro lines streaming while the run executes, tool calls visible as they happen.
Checkable: live status per run; tool/action stream visible mid-run; attach/tail exists.

### D4 — Observability & audit (knowing what zeroshot did)
Anchors: **2** = a diff appears, provenance unknown. **5** = logs exist but are a scroll-dump. **8** = the minimum audit trail: stable run ID; steps + tool calls with arguments and results; time and cost per run; the run's changes reviewable as a diff; human-readable recap per run; resume-by-handle from full context; honest incompleteness (unfinished work labeled). **10** = queryable traces (filter by step type, find loops, cost rollups per run/session) and fork-able runs; the audit trail is agent-proof.
Checkable: run ID + resume; logs show steps not just stdout; diff surface; cost/time recorded; recap attached; failed run resumable after a fix.

### D5 — Verification loop
Anchors: **2** = agent claims success, nothing captured. **5** = tests run once, exit code not recorded, failures reported as done-with-caveats. **8** = the verify command + exit code + log tail are captured mechanically; a failing check re-enters the loop as must-fix; bounded rounds (cap ≈ 5) with an impasse outcome (stop → human); the critic/reviewer is structurally independent and emits a parseable verdict; test-integrity tripwire (deleted/weakened tests flagged before any delivery rung above leave-local). **10** = heterogeneous critics (two differently-built reviewers; overlap ≈ zero per the 146-PR study) and the loop's per-round verdicts land in a one-page artifact.
Checkable: evidence captured, not claimed; failure re-runs; round cap; independent critic verdict; CI-weakening flagged.

### D6 — Delivery gates (blast radius)
Anchors: **2** = everything auto-merges. **5** = one yes/no gate. **8** = the leave-local → push → pr → ship ladder, each rung demanding strictly more evidence; run metadata records which rung ran and which checks it demanded; rollback story per run (baseline + full diff = mechanical undo); autonomy earned per work type and revocable. **10** = automatic decisions record the policy that allowed them; an escaped defect suspends autonomy for that class (Red Hat pattern).
Checkable: ladder visible per item; evidence scales with rung; rollback is mechanical; policies recorded.

### D7 — Multi-session & context
Anchors: **2** = every session starts from zero. **5** = a project instruction file exists but is stale/bloated. **8** = one lean committed instruction file (AGENTS.md-style, ≤200 lines of checkable facts) auto-loads every run; managed (Chief) and direct (pi) sessions mix cleanly; per-item chat carries context; handoff artifacts (plan/spec/summary) move work between sessions. **10** = agent auto-memory captures corrections per project; sessions are resumable/forkable objects.
Checkable: AGENTS.md auto-loaded; direct session picks up project state; per-item chat informed; handoff artifact exists.

### D8 — Friction & trust
Anchors: **2** = dead ends everywhere; failures dump state. **5** = recoverable but manual. **8** = approval attention spent only on risky/irreversible actions; failures stop-and-report with recovery intact (no state dump — the Warp critique); interrupts/steering reach a running cluster; nothing requires scrolling raw transcripts. **10** = the machine tells the developer what needs a decision before they ask (urgent-first surfacing) and never hides a failure behind a collapse.
Checkable: no dead ends in the flows exercised; steering works; failures honest; decisions surface proactively.

## The gate

- **Overall** = mean(D1…D8), scored by a fresh-context harsh critic with receipts (transcripts, API outputs, screenshots, run logs — never vibes).
- **Exit** when overall ≥ **9.0** AND no dimension < **8**.
- Otherwise: every friction point becomes a refactor work item **filed against monster.work itself through its own surfaces**, run through the matching work type, re-verified, re-scored. Loop.
- The critic must name, per dimension, the single worst remaining gap + the next two, ranked. The builder (me) fixes in that order.

## Scoring protocol (per iteration)

1. The critic (fresh context, never the builder) walks the same flows a developer would: file an item, watch a run, try to answer the four observability questions (what is it doing / what changed / why did it fail / what did it cost), attempt recovery from a failure, gate a delivery.
2. Score all 8 dimensions with one receipt minimum each; a dimension with no receipt scores 0.
3. Deliver: scores, the ranked gap list, and the friction log (each entry → a refactor item).
4. Builder runs the refactors through monster.work (dogfood), then iteration repeats.
