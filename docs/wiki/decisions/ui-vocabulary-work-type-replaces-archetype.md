---
type: Decision
title: "UI vocabulary: 'work type' replaces 'archetype' everywhere"
description: An existing naming decision mandates 'work type' as the domain term. During the UI audit, stale 'archetype' wording was found in the new-item form ('proposes an
tags: [naming, ui-copy]
timestamp: "2026-12-06T13:06:36.076Z"
---

# UI vocabulary: 'work type' replaces 'archetype' everywhere

An existing naming decision mandates 'work type' as the domain term. During the UI audit, stale 'archetype' wording was found in the new-item form ('proposes an archetype…') and the runs table column header (ARCHETYPE → Type) and was fixed.

Corollary convention: verdicts use one word — rows say 'passed' matching the filter, not 'done'. Raw receipt/error strings are humanized with full text in the `title` attribute.
