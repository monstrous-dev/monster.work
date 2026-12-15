---
type: Learning
title: "Intake resolves targetProject by name or path"
description: "findRegisteredProject (projects.ts) matches an intake target against the registry by separator-normalized NOCASE path first, then by exact NOCASE name; the registry's path is stored either way, so board scoping and a run's cwd see the same string."
tags: [intake, projects, registry, gotcha]
resource: app/src/lib/server/projects.ts
timestamp: "2026-12-14T13:21:45.078Z"
---

# Intake resolves targetProject by name or path

The registry gates every intake target, and `findRegisteredProject` (projects.ts, 2026-12-10)
accepts **either** the registered name or a path to it: path match (separator-normalized — the
registry stores forward slashes — and NOCASE) wins over name match (exact, NOCASE), so a name
that doubles as another project's path resolves to the path hit. Unknown targets are still
refused ("register it at /projects first").

The stored `targetProject` is always **the registry's own path**, whichever way the filer said it
— the board's scoping and a run's cwd see one string. `isRegisteredProject` is now a thin boolean
wrapper over `findRegisteredProject`.

Since schema v11 (2026-12-14) resolution sees **registered rows only** — a dormant
(`unregisteredAt`) row's name or path resolves to `null`, so naming an unregistered folder is
just the ordinary "register it first" refusal; re-registering re-arms the dormant row and the
same name/path resolves again.

Why: dogfooding showed callers (people and the Chief) naturally say `tinykv`, not
`E:/tinykv.work` — the old gate accepted only the path form.
