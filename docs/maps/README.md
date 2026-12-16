# data.monster — maps (composition, surfaces, entities, goals, mindmap)

Static, self-contained map documents for the data.monster project as it is at
**v0.2.29** (2026-12-15). Every page is a single HTML file with its Pele-rendered
SVG inline and a `<details>` block holding the Mermaid source — open the HTML
directly, or copy the `.mmd` into [pele.run/examples](https://pele.run/examples).

All maps share one model (see `composition/composition-model.html`):

- a project's composition is a flat typed graph — **Surfaces**, **Core Features**,
  **Entities** — connected by **spans** / **builds on** / **exposes** (ADR-0001);
- **work items** attach to exactly one composition node and raise **composition
  deltas** that the user confirms (ADR-0002).

## Index

### mindmap/

| File | What it is |
| --- | --- |
| `data-monster-mindmap.html` · `dm-mindmap.mmd` · `.svg` | The project as one mindmap: root `data.monster` branching into Goals, Surfaces, Core features, Entities, Runs everywhere (Pele `mindmap`). |

### composition/

| File | What it is |
| --- | --- |
| `data-monster-composition.html` · `dm-hi.mmd/.svg` · `dm-map.mmd/.svg` | The composition map with a **High level ⇄ Detailed** toggle: 9 surfaces · 17 core features · 4 cross-cutting · 12 entities (high) / 16 · 46 · 5 · 31 (detailed). Districts = surfaces, blocks = features present there, bands = runs-everywhere and foundation. Hover a block to light its entities. |
| `data-monster-as-is-detailed.html` | The detailed-as-is page (same data as the Detailed view, standalone). |
| `surfaces-and-entities.html` · `dm-es-hi.mmd/.svg` · `dm-es-full.mmd/.svg` | Features removed: surfaces on top, each listing the entities it exposes; entities below with where they live. Hover draws the exposes wires; **All links** toggle. High: 9 · 12 · 27 links; detailed: 16 · 31 · 69 links. |
| `goals-cores-entities.html` · `dm-goals.mmd/.svg` | Containment + relationships: Project ⊃ Goals (6) ⊃ Cores (12) ⊃ Entities (12), 58 typed links — goal → core *achieved by*, core → entity *builds on*, entity → entity *references*. Hover traces a path. |
| `composition-model.html` · `model.mmd/.svg` · `model-er.mmd/.svg` | The schema: Project, Surface, Core Feature, Entity, Work item, Composition delta and their links — flowchart form plus an ER data-model form. |

### examples/

| File | What it is |
| --- | --- |
| `recipe-example.html` · `recipe-block.mmd/.svg` | "Recipe Box" example: goals, cores, entities — containment inside a project boundary with typed relationship edges. |
| `recipe-3col.html` · `recipe-3col.mmd/.svg` | "Recipe Box" example: three columns flowing left → right, **surface → feature → entity** (the simplest full reading). |

### concept/  (monster.work brainstorm prototypes, kept for reference)

| File | What it is |
| --- | --- |
| `project-growth-map.html` · `growth.mmd/.svg` · `chapters_tb.mmd/.svg` | Growth map: current composition + work provenance edges (work → added/extended/changed) and a growth-by-chapter strip. |
| `composition-standing.html` · `standing.mmd/.svg` · `detail.mmd/.svg` | Standing map: each node shaded delivered / active / to do / untouched / proposed, with a node drill-down of work chips. |
| `week-to-composition.html` · `week.mmd/.svg` | One week's user stories on the left wired into the project composition on the right. |
| `project-as-map.html` · `map.mmd/.svg` | The project as a territory: districts = surfaces, blocks = features, foundation band, proposed expansion band, live story wires. |

## Provenance

Surfaces from `src/routes/**` + the layout's dev menu; tab sets from the `data`,
`settings`, `agent`, `studio` and home pages; entity homes from the Rust command
modules, `dm/` path strings and `d8a_monster_*` tables; goals distilled from
`README.md`, `.datamonster/contexts/default/context.yaml` and `docs/llm/index.md`.
Known drift caught: the root README still mentions a `/query` route (now `/studio`),
and the Data hub "Ingest" tab from the 2026-12-08 wiki no longer exists — the
ingest chain lives in Connect, Studio and the table drawer. The maps follow the code.
