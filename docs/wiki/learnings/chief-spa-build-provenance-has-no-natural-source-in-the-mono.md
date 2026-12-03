---
type: Learning
title: Chief SPA build provenance has no natural source in the monorepo
description: "Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exist: (a) manual sync r"
tags: [chief, ci, monorepo]
timestamp: "2026-12-03T13:03:13.013Z"
---

# Chief SPA build provenance has no natural source in the monorepo

Chief (E:/plugins.monster/chief) is not on GitHub, but the monorepo's `apps/app` must serve its adapter-static SPA build. Three options exist: (a) manual sync ritual from chief sessions, (b) monster.work CI checking out a private chief repo with a PAT, (c) chief-side CI pushing the artifact. Recommended: (a) now, upgrade to (b) once chief lands on GitHub — avoids publishing chief source prematurely.
