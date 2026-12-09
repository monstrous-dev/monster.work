# User vs assistant distinction — findings

Subtopic research for the Chief chat restyle (monster.work). Question: how do leading AI chat
products visually distinguish USER messages from ASSISTANT messages, and what does that imply for a
minimal monochrome-zinc (Midday/Linear-like) design language? Researched 2026-12-09.

## Product teardown

| Product | User message treatment | Assistant message treatment |
| --- | --- | --- |
| ChatGPT | Right-aligned bubble in soft gray (`#F7F7F8` light / `#2F2F2F` dark), max-width 80% of container, asymmetric corners 18/18/18/4pt (small "pointer" corner), padding 10×14pt, same font size/weight as assistant text | NO bubble — plain markdown prose flowing full-width on the canvas like a document; optional 24pt sparkle mark; feedback row (regenerate/copy/👍/👎) below |
| Claude.ai | User turn visually distinct from the reply via subtle background shading/alignment rather than a messenger-style bubble | Flat, full-width message column (~768px max), rich markdown; left-aligned avatar-free text; collapsible "Thought process" section on a beige tint |
| Google Gemini | Distinct user turn on the right; assistant replies left-aligned avatar-free | Full-width markdown; animated skeleton lines while loading |
| Microsoft Copilot | Right-aligned user bubble; assistant left-aligned avatar-free in the standalone app | Full-width response; 6-icon action bar with adjacent thumbs up/down |
| Perplexity | Compact, visually distinct user query turn | Full-width answer (~720px column) with inline superscript citations and numbered sources |
| Poe | No dedicated teardown found in this research; follows the same convention family (user turns in compact bubbles, assistant replies as full-width prose) | — |
| Cross-system evidence | Northbase study of 12 systems (233 output instances): all 6 standalone AI chats (ChatGPT, Claude, Gemini, Perplexity, Copilot, v0) distinguish authors by alignment — "left-aligned text for AI and right-aligned bubbles for users" | 0 of 6 standalone chats show an AI avatar next to responses; only 2 of 12 integrated tools (GitHub Copilot, Retool AI) use one, where multiple AI personas coexist |

## Key findings

1. **The emerging AI-chat convention inverts the messenger pattern: assistant prose is full-width and unboxed; user turns are compact and visually distinct.** ChatGPT's teardown is explicit: "your messages on the right in soft-gray bubbles and the model's responses inline without a bubble — just plain text flowing down the page like a document." [Awesome iOS Design MD: ChatGPT design teardown](https://raw.githubusercontent.com/Meliwat/awesome-ios-design-md/main/design-md/misc/chatgpt/DESIGN.md)
2. **ChatGPT's distinction is purely monochrome and structural — no color, no different typography.** User bubble `#F7F7F8` light / `#2F2F2F` dark on a `#FFFFFF`/`#212121` canvas; assistant text uses the exact same font, size (16pt), weight (400) and color as user text. Distinction comes from container + alignment only. The post-2024 design is deliberately monochromatic. [Awesome iOS Design MD: ChatGPT design teardown](https://raw.githubusercontent.com/Meliwat/awesome-ios-design-md/main/design-md/misc/chatgpt/DESIGN.md)
3. **Rounded SMS-style bubbles are now an anti-pattern for AI chat surfaces.** "Bubble shapes that mimic SMS. Round colorful bubbles signal 'casual texting' and undermine the tool framing. Most serious AI chat products (Claude.ai, ChatGPT, Cursor) have moved to flat, full-width messages with subtle background differentiation. Follow that lead." Their FAQ: "Full-width is the current best practice for serious AI chat… Use subtle background shading or alignment to separate user and assistant messages instead. Bubbles are fine for narrow in-app assistants where the chat is clearly a small widget." [Setproduct: AI chat interface UI design](https://setproduct.com/blog/ai-chat-interface-ui-design)
4. **Alignment should be chosen by surface type, per AWS's Cloudscape design system.** "Dense, embedded, and side-panel surfaces: Align every message to the same side… Because a one-sided layout removes alignment as an authorship cue, distinguish the user from the assistant with an avatar or a name. Full, dedicated conversation surfaces: Align outgoing messages to the inline end of the conversation and incoming messages to the inline start, so that the two authors are distinct at a glance. Constrain the width of each bubble." [AWS Cloudscape: Generative AI chat pattern](https://cloudscape.design/patterns/genai/generative-AI-chat)
5. **Accessibility rule: never rely on color alone for authorship.** "AI chat UIs often use color to distinguish user messages from assistant messages. Ensure: The color difference is not the only distinguishing factor. Add labels ('You' / 'Assistant'), alignment differences, or icons." All text must meet WCAG AA (4.5:1 body, 3:1 large). [TheFrontKit: AI chat UI best practices](https://thefrontkit.com/blogs/ai-chat-ui-best-practices) — this validates monster.work's existing YOU/CHIEF label pills as a keeper, just not as the *only* cue.
6. **Avatars are skipped by every standalone AI chat product.** Northbase analyzed 233 AI output instances across 12 systems: "Every standalone chat system in the study skips the AI avatar entirely… all rely on left-aligned text positioning to distinguish AI responses from user messages… Add avatars only when multiple AI personas share the same interface." [Northbase: AI output patterns from 12 enterprise AI systems](https://northbase.design/patterns/ai-output)
7. **The rationale for full-width assistant prose is readability of long markdown.** Long-form replies need generous line-height (~1.6) and a max content width of ~65–80 characters per line; Claude.ai and ChatGPT cap the stream at ~768px, Perplexity ~720px, and render headings, lists, tables and code blocks at full column width. [Setproduct: AI chat interface UI design](https://setproduct.com/blog/ai-chat-interface-ui-design)
8. **Independent specs converge on the same split.** A chat-UI spec states it flatly: "User message: right-aligned bubble, max 85% of the column… Assistant message: Unboxed, full column width." UXPin's guidance: "Use different colors or alignment (left vs. right) for each participant," combining cues in group contexts. [Ayeeye: Chat UI complete spec](https://ayeeye.net/posts/claude-opus/chat-ui-design-philosophy), [UXPin: Chat UI design](https://uxpin.com/studio/blog/chat-user-interface-design)

## Implications for the Chief chat

- **Adopt the ChatGPT split, which is natively monochrome-zinc:** user turns become a right-aligned bubble tinted `bg-zinc-100` light / `bg-zinc-800` dark (≈ ChatGPT's `#F7F7F8`/`#2F2F2F`), max-width ~75–80% of the column; assistant prose stays full-width, unboxed, directly on the canvas.
- **Do NOT differentiate via typography** — keep identical font family, size (~1rem/16px), weight and text color for both authors, exactly like ChatGPT; the container and alignment carry the distinction.
- **Keep the YOU/CHIEF label pills** — they satisfy the "never color alone" accessibility rule and become more useful as secondary confirmation once alignment + tint do the heavy lifting. The Chief's tent mark can live next to the CHIEF label (persona branding), not as a per-message avatar.
- **Skip avatars on messages.** 0/6 standalone AI chats use them; the Chief workbench is a single-assistant operator surface, so an avatar adds noise with no authorship value.
- **Round the user bubble generously but keep one small "pointer" corner** (e.g. `rounded-2xl` with `rounded-br-sm`) for the ChatGPT-style owner cue; assistant messages get no container at all, so markdown headings/code/tables breathe at full column width.
- **Cap the message column at ~720–768px** with line-height ~1.6 for assistant prose — matches Claude.ai/ChatGPT/Perplexity and keeps long operator answers readable.
- **Keep both treatments inside the zinc scale only** — bubble tint is a *surface* change, not an accent color; this preserves the Midday monochrome language (primary `#18181b`, border `#e4e4e7`) with zero new hues.
- **If the Chief chat ever moves into a dense side-panel** (e.g. per-item chat beside the work item), Cloudscape's rule applies instead: single-side alignment + the existing name labels as the authorship cue.

## Sources

- Awesome iOS Design MD — ChatGPT (iOS) design system teardown: https://raw.githubusercontent.com/Meliwat/awesome-ios-design-md/main/design-md/misc/chatgpt/DESIGN.md
- Setproduct — AI chat interface UI design and the states users never see: https://setproduct.com/blog/ai-chat-interface-ui-design
- AWS Cloudscape Design System — Generative AI chat pattern: https://cloudscape.design/patterns/genai/generative-AI-chat
- TheFrontKit — AI Chat UI Best Practices: Chatbot Design Patterns for 2026: https://thefrontkit.com/blogs/ai-chat-ui-best-practices
- Northbase — AI Output Best Practices & Patterns from 12 Enterprise AI Systems: https://northbase.design/patterns/ai-output
- Ayeeye — Chat UI: the complete spec for mobile and desktop: https://ayeeye.net/posts/claude-opus/chat-ui-design-philosophy
- UXPin — Chat UI Design: How to Build Effective Chat Interfaces: https://uxpin.com/studio/blog/chat-user-interface-design
- Ethora — Chat App UI/UX: Design Patterns (AI assistant bubble conventions): https://ethora.com/blog/chat-app-ui-ux-design
