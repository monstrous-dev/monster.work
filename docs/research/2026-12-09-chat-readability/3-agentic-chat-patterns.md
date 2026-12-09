# Agentic chat rendering patterns — findings

Subtopic: how agentic/operator AI products render dense operational content (tool calls, statuses, tables, logs, plans) in chat. For the Chief chat readability work.

## Pattern catalog

| Pattern | Used by | What it looks like |
|---|---|---|
| Live plan / to-do checklist | Claude Code (TodoWrite), Manus, Codex CLI, Cursor, Relevance AI | Step list written up front, ticked off as it goes ("2 of 6 completed"), done steps struck through, summary line on top |
| Live step ledger | Claude Code, Cursor agent mode, Manus | Vertical list of steps with status glyphs (pending = hollow circle, running = animated, done = check, failed = cross); each step collapses to one line; running step pinned in view |
| Collapsible tool-call rows | Claude Code, Gemini CLI, Cursor, Emergent, OpenCode | Compact human-language rows ("Viewing 7 paths", "Edited .env", "Created 1 file") expandable to full detail; terminal version is ctrl+o |
| Tool call cards | Claude Code, ChatGPT Agent, Cursor | Card per action: tool name, input, truncated expandable output, duration, status; identical consecutive calls collapse into one card with a count |
| "Thought for N s" disclosure | ChatGPT ("Worked for 11m 2s"), Claude, Gemini, Claude Code | Reasoning collapsed behind a timer label; one-line summary visible, full chain on expand |
| Diff-first result summary | Cursor, Claude Code, GitHub Copilot coding agent, Lovable, Bolt | Result leads with a structured block (files changed + counts/deltas), prose below collapsed if > 3 lines |
| Confidence & gaps footer | Devin (blockers), Claude Code/Cursor (test results) | Three-part footer: **Verified** / **Assumed** / **Could not do**; empty sections read "none" |
| Generative UI widgets | ChatGPT Apps SDK, v0, Langdock, Vercel AI SDK | Model answers with real components: tables, charts, cards, carousels instead of prose |
| Inline entity chips | Linear (@-delegation), Cursor (@-file pills), aisat-intel (citation/scope chips), GitHub issue refs | Typed references as clickable pills inside/near chat text: `#issue`, `[1]` citation chips, "answering from: 2 documents" removable scope chip |
| Agent inbox grouping | Claude Code agent view, Warp, Cursor sidebar | Sessions grouped by state: Needs input / Working / Completed / Failed — same color+icon+words everywhere |
| Status-verb activity line | Claude Code, Emergent, Lindy | "Grooving… (esc to interrupt · 6s · ↓ 441 tokens)" — personality plus hard data (elapsed time, tokens, interrupt hint) |
| Inline clarification/approval cards | Gumloop, aisat-intel, Claude Code | Form-like card rendered in the thread (never a modal): question line + 2–4 option chips + free-text escape |

## Key findings

1. **Agent UI ≠ chat UI.** Chat is dialogue (one turn, user watching); agent UI is delegation (one goal, dozens of actions, user absent, trust by audit). "If the screen shows a 300-line chat transcript and a blinking cursor, the interface has failed" — the screen must answer three questions: what did you do, what do you need from me, what can I undo. [Setproduct: 16 AI agent UI design patterns](https://setproduct.com/blog/ai-agent-ui-design-patterns)

2. **The live step ledger is the universal pattern.** "A vertical list of steps with status glyphs: pending (hollow circle), running (animated), done (check), failed (cross). Steps collapse to one line; expanding one reveals its tool calls. The running step is pinned into view." Failed steps stay in place and marked — a ledger that only shows successes hides the audit story. [Setproduct](https://setproduct.com/blog/ai-agent-ui-design-patterns). aidesign.guide agrees: "If you build one new component this quarter, I'd build this one… a Checklist with four states per item (pending, in progress, done, skipped or failed) and a summary line." [aidesign.guide: Agentic UX Patterns](https://aidesign.guide/agentic-ux-patterns)

3. **Tool-call rows must be written in human verbs, not tool names.** "'Edited 1 file' is useful. 'Called tool: file_write' is noise. Put the verb list in your content guidelines (Viewing, Searching, Edited, Created, Ran)." Each row shows name/title while running, then ok/error + duration; failure state is read from the tool result status, never inferred from output text. [aidesign.guide](https://aidesign.guide/agentic-ux-patterns), [aisat-intel chat spec](https://github.com/truongpx396/aisat-intel/blob/main/design-system/aisat-intel/pages/chat.md)

4. **Tool call cards carry duration and truncate+expand output.** "Every external action becomes a card: tool name, input, output (truncated, expandable), duration and status. Cards nest inside their ledger step. Identical consecutive calls collapse into one card with a count." A 40-second command reads as thinking unless the card says "40s". [Setproduct](https://setproduct.com/blog/ai-agent-ui-design-patterns)

5. **Collapsibility rules differ by call type.** In the Vercel AI SDK / shadcn world: "Reads and searches can fold into a one-line summary. Edits, commands and errors should stay expanded." Tool parts are typed (`tool-<name>`) with states `input-streaming → input-available → output-available → output-error` (plus approval states for HITL); every state needs a distinct look, and a result must be shown when useful — "a tool call that only says 'Done' teaches users to ignore tool calls." [dev.to: shadcn/ui + AI SDK chat UI](https://dev.to/preetsuthar17/how-to-build-an-ai-chat-ui-with-shadcnui-and-the-vercel-ai-sdk-that-survives-real-users-1ln3)

6. **Render message parts, not strings.** The AI SDK's `UIMessage.parts` is a typed array — text, reasoning, tool parts, sources, files — and the prescribed anatomy is one component per part type (ToolCall, Thinking, Source) composed in order. shadcn/ui shipped "AI Elements" with 21 copy-in patterns including Chat, Reasoning and Tool. [dev.to](https://dev.to/preetsuthar17/how-to-build-an-ai-chat-ui-with-shadcnui-and-the-vercel-ai-sdk-that-survives-real-users-1ln3), [Vercel: AI SDK UIMessage parts](https://github.com/vercel/ai/blob/main/packages/ai/src/ui/ui-messages.ts), [Vercel changelog: AI Elements](https://vercel.com/changelog/introducing-ai-elements)

7. **Results lead with the footprint, not the narration.** "The result view leads with a structured block: files changed with line counts… Prose sits below, collapsed if longer than three lines… sort the block by risk. Deletions first, then external writes, then local edits." Pair it with a Verified/Assumed/Could-not-do footer — "One 'assumed the staging DB matches production' earns more trust than silence." Anti-pattern: "the confident wrong result" and "chat log as audit trail." [Setproduct](https://setproduct.com/blog/ai-agent-ui-design-patterns)

8. **Entity references inside chat work as chips, not raw links.** Documented forms: @-mention context chips with file-type icon and remove button (Cursor, Notion AI); inline `[1] [2]` citation chips that scroll to a Sources strip under the answer (aisat-intel, Cohere, NotebookLM); a removable scope chip "answering from: 2 documents" (aisat-intel); attachment chips with live ingestion progress. Rule of thumb: never render a bare ID — "a wall of hashes is a readout, not a diagnostic"; chunk rows are "document title + a short preview + an access-level chip." [aidesign.guide](https://aidesign.guide/agentic-ux-patterns), [aisat-intel chat spec](https://github.com/truongpx396/aisat-intel/blob/main/design-system/aisat-intel/pages/chat.md)

9. **OpenAI Apps SDK prescribes the inline card anatomy** for entity/data objects in conversation: title, expand-to-fullscreen affordance, "Show more" for extra list items, max two actions (one primary CTA + one optional secondary), no deep navigation, no nested scrolling — "Cards should auto fit their content and prevent internal scrolling." Inline cards are for "a single action or decision" or "small amounts of structured data… a quick status." [OpenAI Apps SDK UI guidelines](https://developers.openai.com/apps-sdk/concepts/design-guidelines)

10. **Summary-first is the documented default.** "Progressive disclosure reveals AI output in layers: summary first, details on expand, advanced controls only when needed" — canonical example: "a research answer shows three bullet takeaways; 'Show evidence' expands cited quotes, and 'Show agent steps' opens the tool timeline for power users." Common mistakes: hiding critical warnings behind clicks, expand-all by default, losing expanded state on navigation. [AIUX Playground: Progressive Disclosure](https://aiuxplayground.com/glossary/progressive-disclosure). ChatGPT deep research ends its activity feed with "Research completed in 5m" + a report — timeline collapsed, conclusion first. [aidesign.guide](https://aidesign.guide/agentic-ux-patterns)

11. **Devin makes the plan a first-class panel** with real-time step statuses ("Setting up environment > Reading codebase > Writing implementation > Running tests"), editable before run, plus Worklog/Changes/PR/Desktop tabs per session; Cursor's diff-based approval reuses the code-review mental model. "Observability is the product." [Kanopy Labs: Agentic UI Patterns](https://kanopylabs.com/blog/agentic-ui-patterns-designing-ai-agent-interfaces), [aidesign.guide](https://aidesign.guide/agentic-ux-patterns)

12. **Statuses must mean the same thing everywhere.** "'Needs input', 'Working', 'Completed', 'Failed' should mean the same thing (same color, same icon, same words) in the inbox, the notification and the session header." Also: distinguish "working" from "waiting on you" — most products render both identically and it costs hours. [aidesign.guide](https://aidesign.guide/agentic-ux-patterns), [Setproduct](https://setproduct.com/blog/ai-agent-ui-design-patterns)

13. **Dense diagnostics render as a funnel, not parallel tables.** Retrieval detail shown as a narrowing ("9 candidates → 7 after clearance → 3 used, each stage showing what entered, what left, its duration, and a drawn cutoff line") instead of five score lists the reader must join by eye; near-misses styled grey below the line. [aisat-intel chat spec](https://github.com/truongpx396/aisat-intel/blob/main/design-system/aisat-intel/pages/chat.md)

## Implications for the Chief chat

- **Upgrade flat status rows into a step-ledger component**: one line per work item/run with four status glyphs (pending/running/done/failed — failed stays visible and marked), grouped under a summary line ("3 of 5 in review"), running item pinned. This directly replaces today's dotted-leader monospace wall.
- **Replace tiny status pills with the same status vocabulary everywhere** (chat rows, mailbox, /runs ledger, nav pill): same color + icon + word per state, and a visibly distinct "waiting on you" (in-review/approval-gated) vs "working" (classifying/running) treatment — the Chief's gates are exactly the case this distinction exists for.
- **Tool calls and run results become collapsible cards, not text rows**: human-verb header ("Grilled spec", "Ran feature run #12 · 4m 20s"), truncated expandable output, duration on the card, consecutive identical calls merged with a count. Reads/searches fold to one line; errors and failed runs stay expanded by default.
- **Result messages lead with a structured footprint block**: items changed by state (failed → fixed, new in review, delivered), counts and deltas, sorted by risk; the narrative prose sits below, collapsed if longer than ~3 lines. Add the Verified/Assumed/Could-not-do footer to every run result — the Chief's classifier confidence is a natural fit.
- **Work items, projects and runs referenced in prose become inline entity chips** (icon + title + status glyph, link intact, never a truncated dotted-leader URL); a bare path/ID is never shown — always title + short preview + status chip. Long lists inside one answer become an "Show more" disclosure per the OpenAI inline-card rules (max 2 actions, no internal scrolling).
- **Next-step suggestions render as an explicit action-chip row after the answer** (fade in after streaming, click = send), visually distinct from blocking clarification cards, which get their own contained inline-card treatment with a free-text escape.
- **Adopt message-parts rendering architecture**: structure each Chief report as typed parts (summary → status-table → tool-cards → suggestions), so each part maps to one component and the chat stops being one big preformatted string. The AI SDK/AI Elements part anatomy is the reference shape.
- **Progressive disclosure with a summary-first default**: every long Chief turn opens with 2–3 takeaway bullets, details (full tables, logs, evidence) behind explicit "Show details / Show steps" expanders; never hide errors or approval requests behind a collapse.

## Sources

- Setproduct — 16 AI agent UI design patterns for plans, approvals and undo: https://setproduct.com/blog/ai-agent-ui-design-patterns
- The AI Design Guide — Agentic UX Patterns (39 patterns, 74 screenshots): https://aidesign.guide/agentic-ux-patterns
- Kanopy Labs — Agentic UI Patterns: Designing Interfaces for AI Agent Products: https://kanopylabs.com/blog/agentic-ui-patterns-designing-ai-agent-interfaces
- dev.to — How to build an AI chat UI with shadcn/ui and the Vercel AI SDK that survives real users: https://dev.to/preetsuthar17/how-to-build-an-ai-chat-ui-with-shadcnui-and-the-vercel-ai-sdk-that-survives-real-users-1ln3
- Vercel AI SDK — Chatbot Tool Usage (tool parts & states): https://sdk.vercel.ai/docs/ai-sdk-ui/chatbot-tool-usage
- vercel/ai — UIMessage parts type definition: https://github.com/vercel/ai/blob/main/packages/ai/src/ui/ui-messages.ts
- Vercel changelog — Introducing AI Elements: https://vercel.com/changelog/introducing-ai-elements
- shadcn-ui — chatbot-template: https://github.com/shadcn-ui/chatbot-template
- OpenAI Apps SDK — UI guidelines (inline cards, carousels, fullscreen): https://developers.openai.com/apps-sdk/concepts/design-guidelines
- AIUX Playground — Progressive Disclosure (AI glossary): https://aiuxplayground.com/glossary/progressive-disclosure
- Shape of AI — Inline Action pattern: https://www.shapeof.ai/patterns/inline-action
- aisat-intel — chat page design spec (citation chips, activity trail, debug drawer): https://github.com/truongpx396/aisat-intel/blob/main/design-system/aisat-intel/pages/chat.md
- kind-ui/agent-ui — framework-agnostic agent interface components: https://github.com/kind-ui/agent-ui
