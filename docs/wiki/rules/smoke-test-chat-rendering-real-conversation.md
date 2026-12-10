---
type: Rule
title: Smoke-test chat rendering with a real conversation, not the fake seam
description: Visual verification of conductor/chat UI can't use `MONSTER_FAKE_CHAT` (it seeds work-type process chat, not the home conductor) and the home transcript is sess
tags: [testing, chat, e2e]
timestamp: "2026-12-09T05:17:17.709Z"
---

# Smoke-test chat rendering with a real conversation, not the fake seam

Visual verification of conductor/chat UI can't use `MONSTER_FAKE_CHAT` (it seeds work-type process chat, not the home conductor) and the home transcript is session-scoped/blank on load. To exercise the real render pipeline: boot the dev server, send a read-only question like "what is on my plate" through the actual pipeline, poll until the reply lands, then screenshot.

This live smoke test is what caught the title-duplication bug that unit tests' markup model missed.
