---
type: Rule
title: Gated features must make the off-branch a real path, not a dead end
description: "When a tool/flag is user-switchable, implement the disabled branch as an explicit, first-class workflow rather than leaving the caller stuck. Evidence: the SFE "
tags: [conventions, feature-flags, grilling]
timestamp: "2026-12-15T12:45:22.467Z"
---

# Gated features must make the off-branch a real path, not a dead end

When a tool/flag is user-switchable, implement the disabled branch as an explicit, first-class workflow rather than leaving the caller stuck. Evidence: the SFE CLI defaults to **off**, so the `Grill it first` flow prompts the user for Surface / Core Feature / Entity directly — and when a project map exists it seeds those prompts with the map's actual names, prefilling fields when grill answers match. Turning the switch on replaces elicitation with deterministic auto-assignment.

Applies to any future toggle that changes automated behavior: pair the enabled behavior with the manual/elicitation fallback, and let existing data (the map) improve the manual path too.
