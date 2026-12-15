---
type: Learning
title: Mermaid block diagrams don't support linkStyle
description: When producing `.mmd` files meant to be pasted into pele.run, note that Mermaid's `block-beta` diagram type has no `linkStyle` support, so edges render uniforml
tags: [mermaid, diagrams, pele.run]
timestamp: "2026-12-15T11:07:19.226Z"
---

# Mermaid block diagrams don't support linkStyle

When producing `.mmd` files meant to be pasted into pele.run, note that Mermaid's `block-beta` diagram type has no `linkStyle` support, so edges render uniformly there (unlike the HTML version where per-link styling is possible). Plan styling in the HTML artifact, and treat the `.mmd` as structure-only.
