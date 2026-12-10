---
type: Learning
title: API origin is baked into SPA chunks, not the entry
description: To verify which API base the deployed SPA uses, grep the built chunks (e.g. `nodes/0` and the api chunk), not the entry HTML. The apex site (monster.work) shows
tags: [verification, spa]
resource: app/vite.config.ts
timestamp: "2026-12-10T11:17:53.415Z"
---

# API origin is baked into SPA chunks, not the entry

To verify which API base the deployed SPA uses, grep the built chunks (e.g. `nodes/0` and the api chunk), not the entry HTML. The apex site (monster.work) shows the port as text in index.html, but app.monster.work's actual callsite lives in hashed chunks.

Update (2026-12-10): chunk *names* are no longer a reliable handle — every build reseeds the hashes, and chunks can be renamed by unrelated changes. The durable answer is the **build stamp**: `BUILD_COMMIT`/`BUILD_TIME` are vite defines in vite.config.ts, the server exposes its own commit via `GET /api/version`, and a page that finds its stamp ≠ the server's knows a new version is live. Verify deployed bundles **by content, not chunk names** — [[verify-deployed-bundle-by-content-not-chunk-names]].
