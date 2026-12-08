---
type: Learning
title: Project hide flag must cover every read surface
description: "Making the Demo project hideable revealed that 'hide a project' touches every listing/query path: board reads, backlog queries, the project registry, the picker"
tags: [scoping, projects]
timestamp: "2026-12-08T15:24:27.468Z"
---

# Project hide flag must cover every read surface

Making the Demo project hideable revealed that 'hide a project' touches every listing/query path: board reads, backlog queries, the project registry, the picker popover, workbench session lists, and even filing-against checks. Hiding is a scoping/SQL concern, not a UI filter.

The folder and all data stay untouched on disk; hidden only means excluded from queries. Any future 'hidden' or 'archived' project flag should be enforced at the query layer across all surfaces, not filtered client-side.
