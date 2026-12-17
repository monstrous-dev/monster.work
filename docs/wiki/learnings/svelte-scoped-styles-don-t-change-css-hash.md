---
type: Learning
title: Svelte-scoped styles don't change CSS hash
description: New Svelte component styles live in the JS chunks, so an unchanged CSS hash after deploy doesn't mean styles didn't ship — verify via content, not the CSS filen
tags: [svelte, deploy]
timestamp: "2026-12-17T08:41:35.928Z"
---

# Svelte-scoped styles don't change CSS hash

New Svelte component styles live in the JS chunks, so an unchanged CSS hash after deploy doesn't mean styles didn't ship — verify via content, not the CSS filename hash.
