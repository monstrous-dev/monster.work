---
type: Learning
title: The @-panel state machine must read the real textarea, never Svelte's bound text
description: The @-panel state machine must read the real textarea, never Svelte's bound text
tags: [svelte-5, composer, filepalette, gotcha, frontend]
timestamp: "2026-12-16T08:48:21.474Z"
---

# The @-panel state machine must read the real textarea, never Svelte's bound text

# The @-panel state machine must read the real textarea, never Svelte's bound text

**Found live** (2026-12-16, ego-browser smoke of the @ file panel): a parent `$effect` that validates "@ + query" from the composer's `bind:value` text flushes **before the character-insertion `input` event lands**, closes the panel, and never reopens — the effect saw `text=""` while the DOM textarea already held `@`. CDP-injected key events deliver the inserted character in a **separate task after keydown**, but real keyboards can hit the same race in edge paths, so the design must not depend on it.

## The fix (FilePalette.svelte)
The whole @ state machine lives inside the FilePalette component and reads the **real element**:

- The composer hands over its textarea via `paletteEl.openAt(taEl)` on the `@` keydown.
- The panel attaches **native `input`/`keydown`/`click` listeners** to that element while open; `sync()` re-derives the query from `ta.value` + `selectionStart` and closes on drift (the `@` deleted, caret moved before it, whitespace in the query).
- Picking strips the `@fragment` by writing `ta.value` directly and dispatching a synthetic `input` event so `bind:value` catches up.
- The composer only delegates arrows/Enter/Tab/Esc via `paletteEl.handleKey(e)` (returns true when consumed) — Enter must attach, not send.

## Rule
For any composer feature that tracks caret-anchored text fragments (@-mentions, slash palettes with arguments), drive the state from native element listeners, not from a `$derived`/`$effect` over Svelte's bound text copy. The bound copy is eventually consistent, not immediately.
