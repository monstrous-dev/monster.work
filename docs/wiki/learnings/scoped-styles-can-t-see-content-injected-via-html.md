---
type: Learning
title: Scoped styles can't see content injected via {@html}
description: The `code` mark rendered through Svelte `{@html}` is invisible to the style scoper (it adds scope hashes at compile time, not runtime). Any markup injected via 
tags: [svelte, styling]
timestamp: "2026-12-10T10:33:11.240Z"
---

# Scoped styles can't see content injected via {@html}

The `code` mark rendered through Svelte `{@html}` is invisible to the style scoper (it adds scope hashes at compile time, not runtime). Any markup injected via `{@html}` needs the raw unscoped selector (e.g. `:global(...)` or an explicit non-hashed selector) for styling to apply.
