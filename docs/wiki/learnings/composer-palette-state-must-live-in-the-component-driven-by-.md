---
type: Learning
title: Composer @-palette state must live in the component, driven by native input events
description: "An Svelte 5 parent-effect state machine for detecting `@` in the textarea breaks under automated/CDP input: text insertion lands as a separate task, so the effe"
tags: [svelte5, frontend, testing]
timestamp: "2026-12-16T08:49:11.644Z"
---

# Composer @-palette state must live in the component, driven by native input events

An Svelte 5 parent-effect state machine for detecting `@` in the textarea breaks under automated/CDP input: text insertion lands as a separate task, so the effect flushes before the character arrives and sees stale text, closing the palette. Never depend on character-insertion being synchronous with keydown.

Fix: FilePalette owns its state machine, attaching native `input`/`keydown` listeners to the textarea itself. Also note `preventDefault` for paste handling must happen synchronously in the keydown/paste handler, so the attachments store splits detection from absorption.
