---
type: Concept
title: Registry as read-scope (disconnect hides, never deletes)
description: "The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project select) only surfaces"
tags: [registry, scoping, mailbox]
timestamp: "2026-12-05T13:13:05.715Z"
---

# Registry as read-scope (disconnect hides, never deletes)

The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project select) only surfaces items with no target or a registered target, funneled through the `readItems` choke point.

Disconnecting a project **flags the row** (`projects.unregisteredAt`, schema v11) — it hides its items but deletes nothing, not even the registry row; re-registering re-arms the same row and everything comes back. Every read path filters on `unregisteredAt IS NULL`: the `registeredScopeSQL` choke point, `listProjects`, the inbox project list, work-type item counts and direct-session lists. Disconnect only refuses while a run is actively executing on that folder (previously it always refused). The processor never auto-runs disconnected items and manual runs refuse them too.
