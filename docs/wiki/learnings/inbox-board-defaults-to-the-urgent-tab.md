---
type: Learning
title: Inbox board defaults to the Urgent tab — deep-link ?tab=open for filed items
description: The Inbox board (`/inbox`) defaults to the **Urgent** tab, which is usually empty — filed items sit under `?tab=open`. The active tab is a URL param (`parseTab(
tags: [inbox, e2e, gotcha]
timestamp: "2026-12-04T15:23:00.670Z"
---

# Inbox board defaults to the Urgent tab — deep-link ?tab=open for filed items

The Inbox board (`/inbox`) defaults to the **Urgent** tab, which is usually empty — filed items sit under `?tab=open`. The active tab is a URL param (`parseTab(url.searchParams.get('tab'))`), so a view is a link.

For E2E (and any deep link), navigate to `/inbox?tab=open` before asserting rows; the `[data-id]` rows render only inside the selected tabpanel.

Refresh 2026-12-04: the empty Urgent tab no longer dead-ends. When `tab === 'urgent'` and the tab is empty while open items exist elsewhere, the page sub-line renders an **"Open the board — N"** link to `/inbox?tab=open` — the calm mailbox stays calm but filed work stays one click away. Tests asserting an *empty* urgent tab must now expect that link, not bare headline text.
