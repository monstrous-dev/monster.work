---
type: Learning
title: Renderer flushed lists on every blank line, resetting counters
description: The conductor writes numbered items separated by blank lines; the transcript renderer flushed the list on each blank line, so 14 items rendered as 14 one-item `
tags: [renderer, lists, testing]
timestamp: "2026-12-09T16:51:05.636Z"
---

# Renderer flushed lists on every blank line, resetting counters

The conductor writes numbered items separated by blank lines; the transcript renderer flushed the list on each blank line, so 14 items rendered as 14 one-item `<ol>`s all numbered "01". Fixed: lists now continue across blank lines so counters run continuously (01→14), covered by two new renderer tests.

Related gotcha when testing this renderer: the row's `title` attribute holds the full plain line (e.g. "a — classifying"), not just the title text, and rows with status "review" get the `is-done` class — assertions must match accordingly.
