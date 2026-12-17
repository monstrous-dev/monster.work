---
type: Learning
title: Restart boot reconciliation replaces a parked run's receipt instead of merging it
description: "Restarting the server while a run is parked at the approval gate does not cleanly resume: boot reconciliation settles the parked run as *failed-interrupted* and"
timestamp: "2026-12-17T13:16:28.249Z"
---

# Restart boot reconciliation replaces a parked run's receipt instead of merging it

Restarting the server while a run is parked at the approval gate does not cleanly resume: boot reconciliation settles the parked run as *failed-interrupted* and **replaces** its receipt. The worker's file edits survive in the tree, but the walk receipt and its evidence are orphaned, so the parked state cannot be resumed from — the item has to be retried as a fresh run.

This matters for sequencing any restart: capture the receipt, the worker diff, and the parked state **before** restarting. Known follow-up: reconciliation should merge into the existing receipt rather than overwrite it.
