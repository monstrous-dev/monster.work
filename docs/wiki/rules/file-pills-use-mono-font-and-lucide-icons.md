---
type: Rule
title: File pills use mono font and lucide icons, not emoji
description: In PreviewStrip file pills, filenames render with `var(--font-mono)` (a filename reads as code) and icons come from the inline lucide convention in `ui/Icon.sve
tags: [ui, icons]
timestamp: "2026-12-10T13:19:03.324Z"
---

# File pills use mono font and lucide icons, not emoji

In PreviewStrip file pills, filenames render with `var(--font-mono)` (a filename reads as code) and icons come from the inline lucide convention in `ui/Icon.svelte` (path data from lucide.dev) — no emoji glyphs. Evidence: user asked for correct fonts + lucide icons; emoji 📄/📝 and ▶/↗ were replaced with `file-text`/`file`/`play`/`external-link`.
