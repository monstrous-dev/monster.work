---
type: Rule
title: Diagram map deliverable convention in docs/maps
description: "Every map shipped to `docs/maps/` is a **self-contained HTML** file: inline SVG of the diagram plus a `<details>` block holding the raw Mermaid source, so the m"
tags: [docs, maps, convention]
timestamp: "2026-12-15T11:40:26.559Z"
---

# Diagram map deliverable convention in docs/maps

Every map shipped to `docs/maps/` is a **self-contained HTML** file: inline SVG of the diagram plus a `<details>` block holding the raw Mermaid source, so the map is both viewable and editable offline. Each map is accompanied by its raw `.mmd` and `.svg` files, and `docs/maps/README.md` indexes the whole collection.

Sub-directories group maps by family: `mindmap/`, `composition/`, `examples/`, `concept/`. Apply this whenever a new diagram is added to the docs folder.
