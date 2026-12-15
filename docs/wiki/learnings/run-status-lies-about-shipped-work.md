---
type: Learning
title: Run status lies about shipped work — attribute growth from composition deltas
description: In the monster.work ledger, work items W45–W49 all have runs ending `failed`, yet their capabilities shipped in v0.3.0. Any graph that derives project growth fr
tags: [ledger, composition, graph, gotcha]
timestamp: "2026-12-15T09:57:51.411Z"
---

# Run status lies about shipped work — attribute growth from composition deltas

In the monster.work ledger, work items W45–W49 all have runs ending `failed`, yet their capabilities shipped in v0.3.0. Any graph that derives project growth from run outcome will misreport history, so growth edges must be built from **confirmed composition deltas + the release version**; keep run outcome only as a non-structural badge on the work node.

A second gotcha in the same data: W46 was filed against Entity `Receipt & telemetry` but also reshaped Surface `Runs ledger`. Attachment (work → one node) and growth (work ⇒ what actually changed) are therefore two distinct edge types, not one.
