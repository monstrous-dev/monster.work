---
type: Concept
title: Week → composition work feed
description: "Proposed design: a single flowchart with two linked panels. The **left panel** is a week's work at user-story granularity — dated stories (Mon → Sun) each with "
timestamp: "2026-12-15T10:07:46.075Z"
---

# Week → composition work feed

Proposed design: a single flowchart with two linked panels. The **left panel** is a week's work at user-story granularity — dated stories (Mon → Sun) each with a state chip (`done` / `to do`). The **right panel** is the project's composition — Surfaces, Core Features, Entities with structural links (`spans`, `builds on`, `exposes`) plus ghost nodes for pending work.

Connectors run story → composition node with growth verbs (`added`, `extended`, `changed`), plus a dotted secondary "touched" edge. Interaction: selecting a story highlights its connectors/nodes and dims the rest; clicking a node does a reverse lookup of every story in the week (or history) that contributed to it. The right panel stays the standing map (delivered / active / to do / untouched / proposed) with the week's contribution lines layered on top.

Modeling note: no new entity is needed — a user story *is* the work item (title, state, date, release), the attachment picks the composition node, and a contribution is an applied composition delta. Open questions from the turn: story prose vs. title-only granularity, day-header grouping vs. flat dated list, keeping the three growth verbs vs. a single "contributed" edge, and whether to save the `.mmd` sources under `docs/design/`.
