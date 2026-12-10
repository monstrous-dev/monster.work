---
type: Learning
title: Vite HMR serves empty CSS module after rapid successive edits
description: Mid-round the dev page rendered completely unstyled and the CSS module served an empty string, despite the file being structurally valid (balanced braces, clean
tags: [vite, hmr, css, debugging]
timestamp: "2026-12-09T16:51:05.606Z"
---

# Vite HMR serves empty CSS module after rapid successive edits

Mid-round the dev page rendered completely unstyled and the CSS module served an empty string, despite the file being structurally valid (balanced braces, clean UTF-8). Cause: vite's HMR state going stale after rapid successive CSS edits — NOT silent byte corruption (a previously suspected recurring issue).

Fix: restart the dev server. Diagnostic path: verify file integrity first (comment/brace balance, encoding), then restart dev server. When probing freshly-edited styles, beware a vite full-page reload racing the probe and giving false readings.
