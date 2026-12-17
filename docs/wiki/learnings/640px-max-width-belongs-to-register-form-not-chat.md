---
type: Learning
title: 640px max-width belongs to register form, not chat
description: "A `max-width: 640px` rule in the CSS belongs to `.register` (the project register form, from the 2026-12-06 grouping audit), not the chat transcript. Don't mist"
tags: [css, chat, style]
resource: app/src/app.css
timestamp: "2026-12-15T12:10:19.942Z"
---

# 640px max-width belongs to register form, not chat

A `max-width: 640px` rule in the CSS belongs to `.register` (the project register form, from the 2026-12-06 grouping audit), not the chat transcript. Don't mistake it for a leftover chat measure cap when probing styles. Chat transcript now runs full ~1010px width after removing its measure cap.

Re-verified 2026-12-15: `.register` still owns the only `max-width: 640px` in app.css; the 0.7.1–0.7.3 layout rounds didn't touch it. Re-verified again after the 0.10.1 app-header shell round: still the only `max-width: 640px` (line ~4189) — the round added the app header, the symmetric `--content-gutter` and rail-card helpers, not a chat measure cap.
