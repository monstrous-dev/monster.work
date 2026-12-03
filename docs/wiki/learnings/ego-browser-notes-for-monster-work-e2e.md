---
type: Learning
title: ego-browser notes for monster.work E2E
description: "Working notes for driving monster.work E2E through ego-browser (Stage D, 2026-12-03):"
tags: [ego-browser, e2e, testing, dialog, mailbox]
timestamp: "2026-12-03T21:08:26.995Z"
---

# ego-browser notes for monster.work E2E

Working notes for driving monster.work E2E through ego-browser (Stage D, 2026-12-03):

- **Composer before Send**: fill the chat composer before waiting for Send to enable — the button is `disabled={!text.trim() || !connected}`, so a premature click never fires.
- **Reject opens a JS confirm**: arm `waitForEvent('dialog')` then accept it. A hung renderer is usually an unanswered confirm modal, not a crash.
- **Board rows are clickable divs, not links** — click the row element itself; don't look for an `<a>` href to navigate.
- **Mailbox semantics**: `GET /api/items/:id` **is** the view that marks the item read. Never GET an item before asserting its unread dot — the assertion will see "read" and pass/fail wrongly. Assert unread state first, then navigate.
