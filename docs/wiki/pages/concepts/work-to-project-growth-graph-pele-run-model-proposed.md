---
type: Concept
title: Work-to-project growth graph (pele.run model, proposed)
description: "Brainstormed model for mapping how a project grew from work. Node kinds: Project (boundary), Surface (stadium, user-facing area), Core Feature (capability spann"
tags: [design, pele.run, draft]
timestamp: "2026-12-15T09:57:51.443Z"
---

# Work-to-project growth graph (pele.run model, proposed)

Brainstormed model for mapping how a project grew from work. Node kinds: Project (boundary), Surface (stadium, user-facing area), Core Feature (capability spanning surfaces), Entity (model/store/domain concept), Work item (dashed box, filed against exactly one node, Project as fallback for structural work). Edges: solid structure (`Feature --spans--> Surface`, `Feature --builds on--> Entity`, `Surface --exposes--> Entity`), dotted attachment, bold labelled growth (`Work ==>|added/extended/changed · vX.Y.Z| Node`).

Two views: **Growth map** (current composition inside the project boundary; answers "what did this work change?") and **Growth by chapter** (same data grouped by release/era with born-in-chapter shading; answers "how did this project get here?"). Strict trees remain rejected per ADR-0001 because features cut across surfaces and entities are shared.

Status: proposed, not yet adopted — pending user choice between keeping both views, dropping the chapter strip, or adding focus-mode as product spec.
