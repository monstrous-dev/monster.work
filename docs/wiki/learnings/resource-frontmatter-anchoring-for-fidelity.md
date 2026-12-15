---
type: Learning
title: resource frontmatter anchoring for fidelity
description: "How to fill `resource:` during fidelity passes (docs/wiki/ concepts missing source frontmatter):"
tags: [wiki, okf, fidelity, resource, curation]
timestamp: "2026-12-15T09:24:19.360Z"
---

# resource frontmatter anchoring for fidelity

How to fill `resource:` during fidelity passes (docs/wiki/ concepts missing source frontmatter):

- Resolution is `resolve(cwd, res)` in the wiki-context extension, so repo-relative paths (e.g. `app/src/lib/server/pi.ts`) are the norm; an absolute `E:/...` path also resolves and falls back to file mtime when git can't see it.
- Broad/multi-file decisions anchor to their ONE primary implementation file, matching existing precedent: direct-managed-sessions → direct.ts, adopt-midday → app.css, ADR-0020 → pi.ts, archetype-stack → work-type-graphs.ts.
- Genuinely sourceless concepts stay as they are: pure process/scope decisions (gauntlet bar, chief-parity bar), structural records with no single file (monorepo split, Railway wiring across 2 Dockerfiles + 2 nginx.confs + dashboard), decisions whose implementation was deleted (in-app folder browser), cross-file copy/vocabulary rules, external-tool learnings (AInotate CLI internals, pi harness behavior), and whole-tree artifacts (architecture/file-tree — hand-maintained, no generator).
- Adding `resource:` enables immediate drift comparison (concept timestamp vs resource commit/mtime), so spot-verify the claims against the source in the same pass, refresh any drifted claims, and bump the timestamp — otherwise the next session flags them stale despite a fresh verification.
