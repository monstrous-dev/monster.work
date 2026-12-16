---
type: Concept
title: Composer attachments & @ FilePalette
description: All chat inputs support pasting files/images as attachments (chips via `composer-attachments.svelte.ts` + `AttachmentChips.svelte`), and an `@` FilePalette open
tags: [feature, chat, composer]
timestamp: "2026-12-16T08:49:11.668Z"
---

# Composer attachments & @ FilePalette

All chat inputs support pasting files/images as attachments (chips via `composer-attachments.svelte.ts` + `AttachmentChips.svelte`), and an `@` FilePalette opens per composer: workspace file search by default (rooted at the project path where available, e.g. `previewProject`), explorer mode that can navigate outside the workspace with a badge, and type-to-filter in both modes.

Server side mirrors the pi CLI `@file` convention: `<file name="...">content</file>` for text, base64 for images; `prompt(text, { images: ImageContent[] })` carries images natively. Wired into chief page, DirectWorkbench, work-item ChatPanel, and the work-type chat dock (paste-images only — no workspace there).
