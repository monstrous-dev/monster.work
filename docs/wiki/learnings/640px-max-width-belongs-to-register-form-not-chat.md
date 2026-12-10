---
type: Learning
title: 640px max-width belongs to register form, not chat
description: "A `max-width: 640px` rule in the CSS belongs to `.register` (the project register form, from the 2026-12-06 grouping audit), not the chat transcript. Don't mist"
tags: [css, chat, style]
resource: app/src/app.css
timestamp: "2026-12-09T17:26:42.733Z"
---

# 640px max-width belongs to register form, not chat

A `max-width: 640px` rule in the CSS belongs to `.register` (the project register form, from the 2026-12-06 grouping audit), not the chat transcript. Don't mistake it for a leftover chat measure cap when probing styles. Chat transcript now runs full ~1010px width after removing its measure cap.
