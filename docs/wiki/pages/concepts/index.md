# Concepts

_Abstract ideas and definitions will be listed here._
- [The dev's five jobs-to-be-done (J1–J5)](./the-dev-s-five-jobs-to-be-done-j1-j5.md) - The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus the hosted SPA's unpa
- [Registry as read-scope (disconnect hides, never deletes)](./registry-read-scope-hides-never-deletes.md) - The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project select) only surfaces
- [Global spacing system via .page flex rhythm](./global-spacing-system-via-page-flex-rhythm.md) - `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages normalize automatica
- [Agent ecosystem map: skills vs plugins vs sub-agents](./agent-ecosystem-map.md) - Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-plugins.org** is the
- [Grill this idea flow](./grill-this-idea-flow.md) - On the Ideate tab, a rough idea can be 'grilled' — pi asks the questions whose answers change the work. Short answers plus the idea are moved into the New tab a
- [Gestalt Gauntlet Loop](./gestalt-gauntlet-loop.md) - A scoring loop where N surfaces (16 in the first run: home both modes, inbox, 3 backlog tabs, work item, projects, 7 settings tabs, runs) get full-page screensh
- [session-store.ts — shared session reader](./session-store-ts-shared-session-reader.md) - Planned small module wrapping `SessionManager.list(projectPath)` returning `SessionInfo[]` (id, name, timestamps, messageCount, firstMessage). App-created sessi
- [Work-to-project growth graph (pele.run model, proposed)](./work-to-project-growth-graph-pele-run-model-proposed.md) - Brainstormed model for mapping how a project grew from work. Node kinds: Project (boundary), Surface (stadium, user-facing area), Core Feature (capability spann
- [Week → composition work feed](./week-composition-work-feed.md) - Proposed design: a single flowchart with two linked panels. The **left panel** is a week's work at user-story granularity — dated stories (Mon → Sun) each with
- [Project-as-territory map conventions](./project-as-territory-map-conventions.md) - Visual mapping for project growth maps: framed districts = Surfaces, blocks = Core Features (a spanning feature is repeated in every district it touches — same 
