---
type: Concept
title: Surface-exposes-Entity relation
description: "The composition map reduces to a single surviving relation between surfaces (places) and entities (things): **exposes**. It is derived as the union of what each"
tags: [design, data-model]
timestamp: "2026-12-15T10:47:53.155Z"
---

# Surface-exposes-Entity relation

The composition map reduces to a single surviving relation between surfaces (places) and entities (things): **exposes**. It is derived as the union of what each surface's features build on (feature → entity tables), so it stays consistent with the full feature maps.

Special case: Home is mapped to Session and Setting only (it hosts the Agent-P view and LLM setup), not derived from features. High-level view groups to 9 surfaces / 12 entities / 27 links; detailed view expands to 16 routes / 31 stored things / 69 links.
