---
type: Rule
title: This frontend has no icon or ui-barrel imports
description: When adding components to monster.work, do not import `lucide` icons or a `$lib/ui` barrel — neither exists. Icons are **inline SVG** written directly in the co
tags: [conventions, frontend, svelte]
timestamp: "2026-12-10T10:06:14.799Z"
---

# This frontend has no icon or ui-barrel imports

When adding components to monster.work, do not import `lucide` icons or a `$lib/ui` barrel — neither exists. Icons are **inline SVG** written directly in the component, and UI primitives are imported from their own module paths.

Evidence: the first draft of `FolderBrowser.svelte` used lucide + a ui barrel and had to be rewritten; both imports broke on build/typecheck.
