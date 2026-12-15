---
type: Learning
title: Bubbling long markdown is an anti-pattern
description: "Research teardowns (ChatGPT/Claude/Gemini/Perplexity) confirm Chief replies should stay full-width unboxed prose; long markdown in boxed turns is a documented readability anti-pattern. Implemented as the person's full-width strip with right-aligned content (app.css, 2026-12-09)."
tags: [ux, frontend]
resource: app/src/app.css
timestamp: "2026-12-15T12:10:19.942Z"
---

# Bubbling long markdown is an anti-pattern

Research teardowns (ChatGPT/Claude/Gemini/Perplexity) confirm Chief replies should stay full-width unboxed prose, and long markdown content inside a boxed turn is a documented readability anti-pattern. None of 6 standalone AI chats use avatars.

**Refreshed 2026-12-15 against app.css** (the person's call, same day): the compact right-aligned tinted bubble evolved into a **full-width strip with right-aligned content** (`align-self: stretch`, `max-width: none`) — the full-width band is the authorship cue, the right edge the side cue; only the person's turn carries a surface. The anti-pattern conclusion stands: Chief replies remain unboxed, no long markdown gets boxed in. Re-verified 2026-12-15: the 0.7.1–0.7.3 layout rounds left the turn-strip rules untouched.
