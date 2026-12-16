# monster.work

A local-first work manager: intake → grill → queued runs on an embedded pi
runtime, with projects as the top-level container. This glossary is the
canonical language for the domain — the oversight/composition work in
particular (2026-12- grilling session).

## Language

### Composition

**Composition**:
The typed graph of a project's Surfaces, Core Features, and Entities —
the structural map the oversight UI is a view of. Not a tree; relations
are first-class.
_Avoid_: hierarchy, spine, structure tree

**Surface**:
A user-facing area of a project: a page, screen, app shell, or CLI.
_Avoid_: page, view, screen, panel

**Core Feature**:
A capability of the project that may span multiple Surfaces and builds
on Entities.
_Avoid_: feature (unqualified), epic, module

**Entity**:
A named thing a project manages — a data model, store, or domain concept —
that Surfaces expose and Core Features build on.
_Avoid_: model, type, resource

**Composition node**:
Any single member of the composition graph: a Surface, a Core Feature, an
Entity, or the Project itself (the structural fallback node).
_Avoid_: element, item

**Composition delta**:
A proposed change to the composition graph — a new or edited node, a new
link, or a work-item attachment — offered by the Chief for one-click
confirmation. The Chief authors; the user is the author of record.
_Avoid_: suggestion, sync, auto-update

**Whole of work**:
The persistent graph view of the selected scope — every composition node
and its attached work, filtered by the project cards selected in the
sidebar. Never hidden or replaced; drill-downs open beside it and stay
connected to it.
_Avoid_: map, overview, dashboard

**Project card**:
The sidebar unit for one project: its stats, status, and activity. Selecting
cards scopes the whole of work; multi-select shows the union.
_Avoid_: tile, entry, row

**Anchored drill-down**:
A panel or drawer opened from the whole of work that stays visually
connected — edges drawn to the nodes it details — so focus never loses
context.
_Avoid_: modal, popup, detail page

### Work

**Work item**:
One unit of requested work flowing through intake → grill → queue → run.
Attaches to exactly one composition node; to the Project itself only when
the work is structural (setup, refactors that touch the whole project).
_Avoid_: task, ticket, issue

**Work type**:
The zeroshot profile a run executes under (Feature, Chore, ...), with its
delivery default, auto-run, auto-confirm, and timeout rope.
_Avoid_: archetype, kind, profile
