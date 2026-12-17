---
type: Decision
title: Run work-type graphs on the embedded pi runtime; retire the zeroshot execution seam
description: **Decision (accepted, 2026-12-17, supersedes the zeroshot-as-engine decisions incl. ADR-0021).** Monster.work runs work-type graphs on its own embedded pi runti
tags: [execution-engine, pi, zeroshot, architecture]
resource: app/src/lib/server/pirun.ts
status: accepted
supersedes: "["decisions/orchestrate-graphs-on-embedded-pi-path-a"]"
timestamp: "2026-12-17T11:46:48.864Z"
---

# Run work-type graphs on the embedded pi runtime; retire the zeroshot execution seam

**Decision (accepted, 2026-12-17, supersedes the zeroshot-as-engine decisions incl. ADR-0021).** Monster.work runs work-type graphs on its own embedded pi runtime instead of the zeroshot CLI. Trigger: runs #9/#10 killed healthy workers mid-turn (the stdout-only stall rope), plus the structural findings from reading zeroshot's pi adapter.

Evidence chain (2026-12-17 investigation):

1. Zeroshot (`@the-open-engine/zeroshot@7.0.1`, `lib/agent-cli-provider/adapters/pi.js`) spawns the real pi CLI per node with hardcoded `--mode json` + **`--no-session`** + `--no-skills`/`--no-prompt-templates`/`--no-context-files`/`--no-approve`; resume/continue is fail-closed ("task-owned identity boundary").
2. Consequence: no pi session file exists for zeroshot runs (verified: nothing in `~/.pi/agent/sessions` during runs #9/#10) — transcripts live only in zeroshot's own cluster DB (`~/.zeroshot/<cluster>.db`, `messages` table), resume/steer/continue are impossible, and liveness is only inferable from stdout chunks (the rope that killed healthy runs).
3. Monster.work already embeds pi in-process (ADR-0020: `createAgentSession`, app-owned agentDir, subscribe-before-prompt → SSE) with native session persistence, full JSONL transcripts, resume and steering — everything zeroshot strips away.

**The plan:**

- **Phase 1 (vertical slice):** pi-native runner for the simplest work type (chore / single-worker graph): persisted pi session seeded with the composed spec, deterministic script checks from the graph, settlement from our own control loop (no receipt contract, no rope; timeout ceiling via cancel), live events → the existing run-log SSE, session id + file stored on the run so Terminal/Chat actually work, per-work-type `engine` setting (default stays `zeroshot` until a type is migrated).
- **Phase 2:** validator + repair loops (feature/bugfix graphs) on the same runner; flip defaults; retire zeroshot.ts to a legacy path.

**Alternatives rejected / deferred:** Atomic (pi-fork verifiable runtime — strong pilot candidate, but a second runtime to maintain; revisit if the in-process runner stalls as a project); Claw Orchestrator (multi-CLI control plane — only relevant if multi-engine fan-out becomes a requirement); patching zeroshot's adapter (installed package, flags hardcoded, breaks on upgrade).

**Consequences:** the stall rope / settlement-contract / receipt-parsing whack-a-mole ends for migrated types; sessions become first-class (read back, continue, steer); the app owns the loop it sells (visibility + control).
