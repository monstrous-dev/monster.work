---
type: Learning
title: "Composer scrollbar root cause: bare-textarea overflow-y auto"
description: "The empty message composer showed a scrollbar because the raw textarea's `overflow-y: auto` marks it scroll-ready even with no overflow — the layout itself was "
tags: [frontend, textarea, css]
resource: app/src/lib/components/ui/Textarea.svelte
timestamp: "2026-12-05T13:13:05.708Z"
---

# Composer scrollbar root cause: bare-textarea overflow-y auto

The empty message composer showed a scrollbar because the raw textarea's `overflow-y: auto` marks it scroll-ready even with no overflow — the layout itself was healthy (44px, no overflow).

Pattern for auto-growing textareas: `overflow: hidden` at rest, grow by rows, switch to scroll only past a row cap (here 10 rows).
