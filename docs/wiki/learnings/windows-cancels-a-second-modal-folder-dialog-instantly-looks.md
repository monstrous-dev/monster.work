---
type: Learning
title: Windows cancels a second modal folder dialog instantly — looks like a dead button
description: When an `IFileDialog` modal is already open, a second modal pick is cancelled **instantly** by Windows. The call returns `null`/cancelled immediately, which rea
tags: [picker, windows, gotcha, testing]
timestamp: "2026-12-10T09:28:06.643Z"
---

# Windows cancels a second modal folder dialog instantly — looks like a dead button

When an `IFileDialog` modal is already open, a second modal pick is cancelled **instantly** by Windows. The call returns `null`/cancelled immediately, which reads as "the button does nothing" or "nothing happened" — this exact symptom caused a false bisect during development.

Guard the endpoint with a one-at-a-time lock: a Browse while a dialog is open returns `409 "a folder dialog is already open on this machine — finish it first"`. Any test that expects the picker to block must run against a clean state (no other dialog open).
