# The oversight screen is a three-zone layout with a persistent, anchored whole-of-work graph

The primary screen never lets go of the whole: a left sidebar of project
cards (stats, status, activity) acts as the selector/filter; beside it the
whole-of-work graph always renders the entire work of the selected scope
(multi-select shows the union); interacting opens drill-down panels, and
going deeper opens drawers — but every drill-down stays edge-connected to
the graph it came from, so relations remain visible while inspecting detail.

## Considered Options

- **Portfolio-first with replacing drill-down** (project click swaps the
  screen for its map): rejected by the user — losing the whole while
  inspecting a part defeats the core need.
- **Single global mega-map, no scoping**: rejected earlier for unreadability
  at scale; the card-filtered whole of work recovers its benefit on demand
  (select all cards) without the always-on cost.

## Consequences

- The graph renderer must support scoping: unselected projects are dimmed or
  collapsed, selected scope rendered fully.
- Drill-down panels/drawers need anchor positions so connecting edges can be
  drawn into the graph; panels are overlays, never route replacements.
- The screen is canvas-heavy and stateful — selection, open panels, and
  drawer depth are UI state to preserve across navigation.
