---
type: Learning
title: Unregister unlinks but does not delete project data
description: Unregistering a project removes only the `projects` registry row. Work items, runs, chats, recaps and receipts stay in the ledger but become invisible because a
tags: [projects, unregister]
timestamp: "2026-12-10T11:07:49.792Z"
---

# Unregister unlinks but does not delete project data

Unregistering a project removes only the `projects` registry row. Work items, runs, chats, recaps and receipts stay in the ledger but become invisible because all app views filter to registered target folders. Re-registering the same path restores the full history.

Guards/nuances: a 409 is returned if a run is still live on the project (must stop it first), but a dev server started from the preview chip is NOT stopped by unregistering. Nothing on disk is touched (`~/.monster.work/items/`, `~/.zeroshot/<runId>.db`).
