---
type: Artifact
title: Composition model diagram
description: "Diagrams in `docs/maps/composition/`: `composition-model.html` (overview), `model.mmd`/`model.svg` (typed graph view), `model-er.mmd`/`model-er.svg` (ER/data-model vie"
tags: [diagram, composition, data-model]
resource: docs/maps/composition/model.mmd
timestamp: "2026-12-15T12:30:00.000Z"
---

# Composition model diagram

Diagrams in `docs/maps/composition/` (the repo's diagram-map deliverable folder, per
rules/diagram-map-deliverable-convention-in-docs-maps): `composition-model.html`
(overview), `model.mmd`/`model.svg` (typed graph view), `model-er.mmd`/`model-er.svg`
(ER/data-model view). They document the flat typed composition graph: three node kinds (Surface, Core Feature, Entity), three many↔many links (spans, builds on, exposes), work filed against exactly one node, and deltas (added/extended/changed/removed) that count only on user confirmation per ADR-0002. Standing is derived from filed work; growth is confirmed deltas in order.
