# A project's composition is a flat typed graph, not a tree

The oversight UI must show how work relates to what a project is made of.
We decided a project's composition is a flat set of nodes — Surfaces, Core
Features, Entities — connected by typed links (a Core Feature *spans*
Surfaces and *builds on* Entities; a Surface *exposes* Entities). Work items
attach to exactly one composition node, falling back to the Project itself
only for structural work.

## Considered Options

- **Feature-first tree** (Project → Features → Surfaces/Entities): rejected —
  features cut across surfaces and share entities, so the tree forces a fake
  parent.
- **Surface-first tree** (Project → Surfaces → Features/Entities): rejected —
  same failure in the other direction; entities are shared by several
  surfaces and features.
- **Flat typed graph** (chosen): no single spine; every relation is a link,
  so cross-cutting features and shared entities render honestly.

## Consequences

- The data model is graph-shaped (nodes + typed edges), not nested rows.
- Every screen is a view over the same graph: "what's running, for what"
  resolves by walking work item → node → project.
- A work item can never hang off two nodes; if it seems to, it is two work
  items or the attachment is structural (Project node).
