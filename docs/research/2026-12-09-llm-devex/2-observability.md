# Agent-run observability — findings

Subtopic 2 of the LLM DX research (2026-12-09). Scope: how leading agent products and
LLM observability platforms expose what an autonomous agent run did, and the trust /
steering patterns built on top.

## Key findings

1. **Sessions are first-class, file-backed, resumable objects.** Claude Code saves every session continuously as a JSONL transcript at `~/.claude/projects/<project>/<session-id>.jsonl`; each line is a message, tool use/result, model request, or metadata entry. Resume works by ID, name, or transcript path (`claude --resume <session-id>`), `--continue` reopens the newest, and `/resume` switches mid-session; a session picker supports preview, search, and filtering by branch, worktree, or project. [Anthropic: Manage sessions](https://code.claude.com/docs/en/sessions)

2. **Machines must be able to read runs too.** Claude Code's script interfaces: `claude -p --output-format json` returns the result plus session ID, usage, and cost as structured JSON; hooks and the status line receive `transcript_path` (a SessionEnd hook can archive transcripts); the Agent SDK streams each message programmatically; `/export` produces a human-readable rendered transcript. [Anthropic: Manage sessions](https://code.claude.com/docs/en/sessions)

3. **Background sessions are attachable while running.** `claude attach <id>` opens a still-running background session; a prompt passed with `claude --resume <session> "check the tests too"` is delivered to the running session as its next turn before attaching. Resuming restores conversation history (with last compaction summary), model, permission mode, and active goal — and background work that did not finish appears in the resumed transcript as an explicit note that it didn't finish (honest incompleteness reporting). [Anthropic: Manage sessions](https://code.claude.com/docs/en/sessions)

4. **Branching/forking preserves the audit trail while enabling retries.** `/branch` copies the transcript up to a point and switches the process to the copy, original untouched on disk; `--fork-session` does it across processes. `/compact [instructions]` replaces history with a focused summary; checkpointing rewinds code and conversation. Simultaneous resumes of one session warn that messages can go missing unless forked. [Anthropic: Manage sessions](https://code.claude.com/docs/en/sessions)

5. **The Agent SDK doc states the core observability problem plainly:** "SDK agents are long-lived processes that spawn tool calls across many API round-trips. Without telemetry you cannot see which tools ran, how long they took, or where a session stalled." [Anthropic: Hosting the Agent SDK](https://docs.claude.com/en/api/agent-sdk/hosting)

6. **Headless/cloud runs get a console session viewer plus OTel streaming.** The Claude Console offers a session viewer to inspect what a managed agent did — model requests and tool uses. When Claude Code runs in GitHub Actions, "the agent works where you can't see it," so the documented pattern is streaming its OpenTelemetry logs and metrics to CloudWatch and rebuilding the conversation from telemetry. [Anthropic: Session observability](https://platform.claude.com/docs/en/managed-agents/session-observability), [AWS Builder: Watching Claude Code Work](https://builder.aws.com/content/3GBoUD8sLXTAi6GGy0ua1rMSu1Z/watching-claude-code-work-streaming-agent-telemetry-to-cloudwatch-and-rebuilding-the-conversation)

7. **Devin's run recap is the "Work Log": per-step retrospectives.** The Planner tab lists what Devin accomplished; clicking each step reads Devin's retro of that step. Dynamic workflows stream progress into the session, and `log("message")` writes a progress line visible while the run is still executing. [Devin: Work Log](https://docs.devin.ai/collaborate-with-devin/worklog), [Devin: Dynamic Workflows](https://docs.devin.ai/work-with-devin/dynamic-workflows)

8. **Steering mid-run is a deliberate product surface.** Devin's Agent Command Center supports editable queued messages — a message queued while the agent works can be edited before it sends, and queued messages can be sent, edited, removed, or reordered after Devin stops or sleeps. The CLI changelog adds interjection: a message typed while Devin works is handed to the running turn at its next step "with nothing cancelled" (Cmd+Enter). Subagents support approve-or-deny on tool calls as they come up. [Devin: Agent Command Center](https://docs.devin.ai/desktop/spaces), [Devin: Release notes 2026](https://docs.devin.ai/release-notes/2026?find=Progress%20Tab), [Devin CLI changelog](https://docs.devin.ai/cli/changelog/stable), [Devin: Subagents](https://docs.devin.ai/cli/subagents)

9. **A leading critique: "fully autonomous" agents dump state on failure instead of handing over.** Warp: "Agents billed as 'fully autonomous' often just fail the run and hand you a diff, a log, or an error when they hit something they can't resolve" — interactive takeover of a stuck run is the unresolved DX gap. [Warp: autonomous agent stuck — interactive takeover](https://www.warp.dev/articles/autonomous-agent-stuck-interactive-takeover)

10. **The platforms' definition of the minimum trail is a structured, typed trace.** Langfuse: "capturing every step an AI agent takes, including LLM calls, tool invocations, retrievals, and control-flow decisions, as structured traces" — LLM calls record prompts, completions, model parameters, token usage, and cost; tool calls record which tools were available to the model vs. which it actually invoked with what arguments; control flow shows subagents, handoffs, and loop iterations with repeat counts; context captures prompt version and retrieved documents. [Langfuse: AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse)

11. **Why agents need dedicated observability (three failure modes the trail must serve):** failures hide mid-trace (a plausible final answer can mask a wrong tool pick or a loop, so the full trace must be inspectable); agents decide their own spend (cost must be tracked in real time, attributed per trace/user/model); agents run long (traces reach hundreds of thousands of observations, so search, filtering, and aggregate views matter as much as the trace tree). [Langfuse: AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse)

12. **Typed observations make traces queryable, and the agent graph makes them readable.** Langfuse uses 10 observation types (event, span, generation, agent, tool, chain, retriever, evaluator, embedding, guardrail) so traces filter semantically ("show all failed guardrail checks"). The agent graph view has two modes: aggregated (one node per unique step with counters like `retrieve_docs (3/3)`, loops drawn as cycles) and expanded ("as it ran", every call its own node, loops unrolled in execution order) with a deterministic layout. [Langfuse: AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse)

13. **Debugging at scale is productized, not left to scrolling.** Langfuse's trace log view concatenates all observation data of a trace into one scrollable, Ctrl+F-able document; full-text search covers inputs/outputs/metadata across all traces; the observations table queries every LLM call and tool execution as a row (find looping agents by 30+ tool calls with 1 available tool; find dead tools — available but never invoked; audit when a sensitive tool was called). [Langfuse: AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse)

14. **Production monitoring = cost rollups + alerts + evaluation on the same trace data.** Cost/token tracking aggregates per trace, user, session, and model; alerts fire (Slack, webhooks, GitHub Actions) when avg cost per trace, eval score, or p95 latency leaves range; user feedback lands as scores on traces. Evaluation workflow: manual trace review first, then code evaluators (deterministic checks — required tool called, step budget respected, schema parses) and calibrated LLM-as-judge, preferring binary pass/fail over graded scales; production failures become dataset items gating releases in CI. [Langfuse: AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse)

15. **OpenTelemetry is the convergence point, with agent-proofing of the audit itself.** The industry has converged on OTel for agent telemetry (Pydantic AI, smolagents, Strands, LiveKit ship instrumentation), and distributed tracing via trace-ID propagation assembles multi-service/multi-agent runs into one trace. One governance pattern worth copying: tracing is off by default and **agents cannot change it** — the agent must not be able to hide its own audit trail. [Langfuse: AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse), [Olano: AI agent observability](https://olano.ai/resources/ai-agent-observability)

## The minimum audit trail

Checkable list — a run is observable iff all of these exist:

- [ ] Stable run/trace ID; resume works from it (ID, name, or transcript path restores full context).
- [ ] Every LLM call recorded: full messages sent, completion, model + parameters, token usage, cost, latency.
- [ ] Every tool call recorded: tools offered vs. tools invoked, arguments, result, call ID, duration.
- [ ] Control flow visible: subagent/handoff/loop structure in execution order, with loop counts.
- [ ] Context provenance: prompt version, retrieved docs — what the model actually saw at each step.
- [ ] Per-step and per-run status (running/finished/error), including stall detection ("where a session stalled").
- [ ] Cost rollups per run, per session, per model; alerts when cost or latency leaves range.
- [ ] Machine-readable export of the run result (JSON incl. session ID, usage, cost), plus a human-readable rendered transcript.
- [ ] Queryability: full-text search across runs, filterable observations table, chronological log view for long traces.
- [ ] Honest incompleteness: unfinished background work is labeled as not finished in the resumed record.
- [ ] Diff surface: what changed is reviewable as a diff before/at merge (the universal trust artifact).
- [ ] The audit cannot be disabled or edited by the agent itself.

## Scoreable DX criteria

Score monster.work's zeroshot observability 0–10 against these:

1. "What is it doing right now?" is answerable live (progress stream or attach), without digging through files.
2. Every run leaves an inspectable trace — steps, tool calls, tokens, cost, latency — queryable, not just scrollable.
3. "What did it change?" surfaces as a reviewable diff, with unfinished/unverified work explicitly flagged.
4. "Why did it fail?" is answerable from the trace: the erroring step and its input are identifiable mid-run, not just the final error.
5. Cost is visible at all times: per-run and per-cluster rollups, plus budget alerts.
6. Steering mid-run exists: queued/interjected messages reach the running agent at its next step without cancelling in-flight work.
7. Every run is resumable by handle from full context; a failed run can be resumed after a fix without losing history.
8. Any point of a run can be branched/forked to try an alternative while the original stays intact.
9. Trust levers exist for risky steps (tool-call approve/deny) and the audit trail itself is agent-proof.
10. Each run ends with a human-readable recap (per-step retro/worklog) attached to the run record.

## Sources

- Anthropic — Manage sessions (Claude Code docs): https://code.claude.com/docs/en/sessions
- Anthropic — CLI reference: https://code.claude.com/docs/en/cli-reference
- Anthropic — Persist sessions to external storage (Agent SDK): https://code.claude.com/docs/en/agent-sdk/session-storage
- Anthropic — Hosting the Agent SDK: https://docs.claude.com/en/api/agent-sdk/hosting
- Anthropic — Session observability (managed agents, Claude Console): https://platform.claude.com/docs/en/managed-agents/session-observability
- AWS Builder — Watching Claude Code Work: Streaming Agent Telemetry to CloudWatch: https://builder.aws.com/content/3GBoUD8sLXTAi6GGy0ua1rMSu1Z/watching-claude-code-work-streaming-agent-telemetry-to-cloudwatch-and-rebuilding-the-conversation
- Devin Docs — Work Log: https://docs.devin.ai/collaborate-with-devin/worklog
- Devin Docs — Agent Command Center: https://docs.devin.ai/desktop/spaces
- Devin Docs — Release notes 2026: https://docs.devin.ai/release-notes/2026?find=Progress%20Tab
- Devin Docs — Dynamic Workflows: https://docs.devin.ai/work-with-devin/dynamic-workflows
- Devin Docs — Subagents (CLI): https://docs.devin.ai/cli/subagents
- Devin Docs — CLI changelog (stable): https://docs.devin.ai/cli/changelog/stable
- Warp — What Happens When a Fully Autonomous Coding Agent Gets Stuck: https://www.warp.dev/articles/autonomous-agent-stuck-interactive-takeover
- Langfuse — AI Agent Observability, Tracing & Evaluation: https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse
- Olano — AI agent observability: what to trace and how: https://olano.ai/resources/ai-agent-observability
- Splunk — 6 Best AI Agent Observability Tools for Production in 2026: https://www.splunk.com/en_us/blog/learn/best-agent-observability-platforms.html
- AIMultiple — 15 AI Agent Observability Tools: https://aimultiple.com/agentic-monitoring
- Oodle — LLM observability pricing: https://oodle.ai/articles/llm-observability-pricing
