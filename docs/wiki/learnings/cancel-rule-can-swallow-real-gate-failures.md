---
type: Learning
title: Cancel-rule can swallow real gate failures
description: "A 'cancel rule' that suppresses failures indiscriminately hid real test failures during the gate run. Fix: distinguish by exit code so genuine failures surface "
tags: [testing, gate, tooling]
timestamp: "2026-12-05T13:13:05.741Z"
---

# Cancel-rule can swallow real gate failures

A 'cancel rule' that suppresses failures indiscriminately hid real test failures during the gate run. Fix: distinguish by exit code so genuine failures surface while only intended cancellations are filtered. Heuristic: any swallow-noise rule in test gating must key on exit codes, not blanket matching.
