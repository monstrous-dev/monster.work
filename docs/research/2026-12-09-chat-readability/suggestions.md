# Chief chat readability — research synthesis & suggestions

**Date:** 2026-12-09 · **Scope:** research only, no implementation · **Input:** 4 screenshots of the Managed-mode Chief chat + 4 cited research files in this folder.

## The diagnosis (screenshots + research, aligned)

Every complaint you had maps onto a measurable defect:

| Your complaint | Measured defect | Evidence |
| --- | --- | --- |
| "Wall of text" | ~110-char lines (WCAG ceiling is 80; users call 100+ "intimidating"), no whitespace rhythm | [Baymard: line length](https://baymard.com/research-articles/line-length-readability) |
| "Lacks hierarchy" | Headings are same-size bold mono; research says same-size bold is *invisible* to scanners | [NN/g: visual hierarchy](https://nngroup.com/articles/visual-hierarchy-ux-definition) |
| "Not scannable" | Uniform font/size/weight everywhere; only 16% of users read word-by-word — everything must be landable at a glance | [NN/g: how people read online](https://nngroup.com/articles/how-people-read-online) |
| "User vs Chief indistinguishable" | Only a tiny YOU/CHIEF pill; same font, size, color, alignment | Every major AI chat uses container+alignment, not labels alone |
| "No way to link content" | `/work/<id>` as bare underlined mono text; dotted-leader rows that truncate; flat markdown string | Agentic products render entity chips + collapsible ledgers |

**Root cause:** the chat renders one monospace markdown string at one size with one style. The research converges on treating *prose*, *data*, and *actions* as three different things — currently they are all the same thing.

## Suggestions

### P0 — Typography foundation (biggest win, CSS/renderer-level)

1. **Two font families, one rule: sans for prose, mono for artifacts.** All chief prose, user messages, list and table cell prose go in the app's sans stack. Keep the existing mono only for inline code, fenced blocks, paths, run IDs, commands, and data values inside cells. Rello & Baeza-Yates 2016 (eye-tracking, 97 subjects): mono shows no reading-speed penalty but users *significantly prefer* proportional for prose; the word-space ratio mechanism explains the "wall" feel. Radix's model is the reference: sans for Text/Heading, mono only for Code/Kbd.
2. **Cap the message column at ~68–72ch (≈720–768px).** Today's ~110ch is 30 over the WCAG 1.4.8 ceiling. Baymard: long lines are "perceived as intimidating" and abandoned. Claude.ai caps at ~768px, Perplexity ~720px. Implement as `max-width: 68ch` on the message body so it survives font changes. The board sidebar keeps its width; the message column is what gets the cap.
3. **Body type 16px / line-height 1.5–1.6, paragraph spacing ~1em.** The convergent default (Radix step 3, Material 3 body-large). Never the browser-default ~1.2 leading.
4. **Real heading steps for the chief's mini-headings.** h3 ≈ 18px/26 at weight 500–600 with −0.0025em tracking; h2 ≈ 20–24px/28–30. Total ≤3 type sizes per message (NN/g's 3-size rule). Hierarchy comes from size + weight + tracking, not bold-at-body-size.

### P1 — Distinguish user from Chief (the ChatGPT split, already monochrome)

5. **User turns: right-aligned compact bubble** — `zinc-100` light / `zinc-800` dark tint (≈ ChatGPT's `#F7F7F8`/`#2F2F2F`), max-width ~75–85% of the column, generous rounding with one small pointer corner (`rounded-2xl rounded-br-sm`). No new hues — it's a *surface* change inside the zinc scale, so the Midday language survives intact.
6. **Chief replies: full-width, unboxed prose on the canvas** — like ChatGPT/Claude/Gemini. Do NOT put long markdown answers in bubbles (rounded bubbles are a documented anti-pattern for AI chat: they signal SMS, and headings/tables/code need the full column).
7. **Same typography for both speakers** — ChatGPT uses identical font, size (16), weight (400), color for both authors; the container + alignment carries the distinction. No per-speaker fonts.
8. **Keep the YOU/CHIEF pills** — they satisfy the accessibility rule (never distinguish authors by color/tint alone), and become secondary confirmation. Add the Chief's tent mark next to the CHIEF label as persona branding.
9. **No avatars.** Northbase's study of 233 output instances across 12 systems: 0 of 6 standalone AI chats use them. The Chief is a single assistant; an avatar is noise.
10. **Separate consecutive chief messages** — grouped with a smaller gap and one label (or a hairline divider), so "two CHIEF turns in a row" stops reading as one message.

### P1 — Hierarchy & scanning inside chief replies

11. **The two-move spacing rhythm** (NN/g's grouping rule): tight gap (4–8px) between a heading and the content it owns; loose gap (20–24px) between sections. This alone kills most of the wall feeling without any color change. Verify with the squint test.
12. **Emphasis budget ≤3 treatments per message**: bold only on lead-in phrases of bullets/headings, links, and inline-code (styled as a distinct background chip). Today's uniform bold-everywhere removes the signal bold exists to provide.
13. **Content-type mapping in the renderer**: status/item data → real markdown tables (replacing dotted-leader rows); unordered options → bullets; procedures → numbered lists; commands → mono blocks. Tables for "comparisons, attribute lists, small specifications" — exactly what the Chief's item lists are.
14. **Answer-first ("truncated pyramid") — a conductor system-prompt change.** First sentence = the answer + necessary caveats; bad news ("run failed", "I can't") in sentence one — NN/g found users stop reading after sentence one when bad news comes late. Paragraphs ≤2–3 sentences. NN/g's chatbot study: "a longer answer was not a better answer," and streamed dense prose *amplifies* overload.
15. **Stream for scanning**: emit the heading + first bullet early in the stream rather than one dense paragraph.

### P2 — Operational content as components (agentic patterns)

16. **Step-ledger component for item/run lists** (replaces dotted-leader rows): one line per item with a status glyph (pending/running/done/failed; failed stays visible and marked), a summary line on top ("3 of 5 failed · 2 in review"), running item pinned, detail expandable per line. This is the single most-copied pattern in agent UIs (Claude Code, Cursor, Manus).
17. **One status vocabulary everywhere** — same color + icon + word for `failed`/`classifying`/`running`/`in-review` in chat rows, mailbox, /runs, and nav; and a visibly distinct "waiting on you" (review/approval-gated) vs "working" treatment. The Chief's gates are exactly the case this distinction exists for.
18. **Entity chips for `/work/<id>` references in prose**: icon + title + status glyph as a clickable pill — never a bare or truncated path/link (OpenAI's rule: never render a bare ID; "a wall of hashes is a readout, not a diagnostic"). The existing tool-call action chips already prove the pattern works in your renderer — extend it to prose references and table rows.
19. **"Show more" disclosure on long lists** (OpenAI inline-card rules: max 2 actions, no internal scrolling) — but **never collapse errors or approval requests**.
20. **Tool-call cards: duration + human verbs.** Keep your existing chips; add elapsed time ("Ran feature run #12 · 4m 20s" — a 40-second command reads as thinking unless the card says 40s), use human verbs ("Grilled spec", not "called add_steering"), merge consecutive identical calls with a count, and keep errors expanded by default while reads fold to one line.
21. **Verified/Assumed/Could-not-do footer on run reports** (Devin/Claude Code pattern): three-part trust footer; the classifier's confidence and rationale slot in naturally.

### Architecture note (enables P2)

22. **Render structured parts, not one markdown string.** The reference anatomy (Vercel AI SDK `UIMessage.parts` / AI Elements) is a typed part list — summary → status ledger → tool cards → suggestion chips — each part mapped to one component. Your safe markdown-lite renderer (`$lib/client/markdown.ts`) can grow this incrementally: extend the grammar with a `ledger`/`table` block type, or have the conductor emit tool-style structured frames the way it already emits `tool` frames.

## What NOT to do

- Don't introduce accent colors for authorship — the bubble tint is a surface change, zinc only.
- Don't bubble the chief's long answers (anti-pattern; breaks tables/headings/code).
- Don't differentiate speakers by font family or size (ChatGPT/Claude don't).
- Don't add per-message avatars.
- Don't hide failures or approval requests behind collapsibles.

## Suggested order of attack

1. **CSS/renderer pass (P0 + 5–10 + 11):** sans prose, 68ch cap, 16/1.5 body, heading steps, user bubble, spacing rhythm, message grouping. Pure renderer work, no conductor changes.
2. **Renderer components (13, 16–19):** tables, status ledger, entity chips, show-more.
3. **Conductor behavior (14–15, 20–21):** system-prompt for answer-first + table usage; tool-card duration/verbs; trust footer.

## Sources (per file in this folder)

- `1-typography-readability.md` — Baymard, Smashing, Rello & Baeza-Yates 2016, Butterick, Radix Themes, Material 3, WCAG 1.4.8
- `2-user-vs-assistant.md` — ChatGPT teardown, Setproduct AI-chat guide, AWS Cloudscape, Northbase (12 systems), TheFrontKit
- `3-agentic-chat-patterns.md` — Setproduct agent patterns, aidesign.guide (39 patterns), Vercel AI SDK/AI Elements, OpenAI Apps SDK, Devin/Kanopy
- `4-scannability-hierarchy.md` — NN/g (how people read, visual hierarchy, less-chat-more-answer, inverted pyramid), WCAG 1.4.8, markdownforai
