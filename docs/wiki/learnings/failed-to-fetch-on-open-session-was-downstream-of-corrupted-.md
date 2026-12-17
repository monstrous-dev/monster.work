---
type: Learning
title: 'Failed to fetch' on Open session was downstream of corrupted frontend chunks (500s), cleared by a clean rebuild
description: Open session, Approve, and Chat all returned 500s after an interrupted run, which the UI surfaced as `Failed to fetch`. The cause was chunk/asset corruption fro
timestamp: "2026-12-17T13:16:28.438Z"
---

# 'Failed to fetch' on Open session was downstream of corrupted frontend chunks (500s), cleared by a clean rebuild

Open session, Approve, and Chat all returned 500s after an interrupted run, which the UI surfaced as `Failed to fetch`. The cause was chunk/asset corruption from the interrupted build/restart sequence, not a dead endpoint or an API contract break.

Diagnostic value: `Failed to fetch` in this app is a transport-level symptom, so check for 500s on the API *and* asset/chunk integrity before touching the session handlers. A clean rebuild plus restart restored an honest API (real 400s where appropriate) and revived the approve/chat paths.
