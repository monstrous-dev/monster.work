---
type: Entity
title: In-flight session continuation modal on app close
description: "Clusters live on the server, so closing the app does not stop them: on the next boot GET /api/inflight is consulted and, if live runs exist, the app asks once — keep them running or stop them (per-run Stop / Stop all)."
tags: [backend, frontend, sessions, runs]
timestamp: "2026-12-10T11:10:00.000Z"
---

# In-flight session continuation modal on app close

Clusters live on the **server**, not in the browser — closing the app does not stop them. On the next boot the app consults `GET /api/inflight` (`liveRuns(db())`, process truth); when the answer is non-empty it asks **once**: keep the in-flight runs going, or stop them (per-run Stop or Stop all). Stop rides `POST /api/runs/<id>/stop` — the same graceful `zeroshot stop <runId>` the Chief's `stop_run` tool uses (409 when the run never reached the engine or the stop failed). Nothing renders while loading or when the list is empty. Design note: [[reopen-modal-for-runs-orphaned-at-shutdown]].
