---
type: Learning
title: Run completion waits at the gate, not the approval park
description: In the graph walk, `.done` does not resolve when the run parks at the approval gate — tests must wait past the gate (copy the established gate-wait pattern from
tags: [graph-interpreter, testing]
timestamp: "2026-12-17T13:54:44.746Z"
---

# Run completion waits at the gate, not the approval park

In the graph walk, `.done` does not resolve when the run parks at the approval gate — tests must wait past the gate (copy the established gate-wait pattern from the graph tests) before awaiting completion. Parking at approval is an intermediate state, not terminal.
