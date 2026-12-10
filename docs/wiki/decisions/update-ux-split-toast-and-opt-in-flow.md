---
type: Decision
title: "Update UX is split: toast for the hosted SPA, opt-in update flow for the local server"
description: "Two deployment targets, two answers (shipped 2026-12-10, 0.6.0): the hosted SPA toasts a stale page against the server's build commit; the local server gets an opt-in Update flow (check → apply: git pull + npm ci + build → reload offer) that never swaps files under a live run."
tags: [updates, frontend, devops, deployment]
resource: app/src/lib/server/updates.ts
timestamp: "2026-12-10T11:17:53.415Z"
---

# Update UX is split: toast for the hosted SPA, opt-in update flow for the local server

Asked whether to "just ship the updates and show a toast", the assistant recommended treating the two deployment targets as different problems. Both halves **shipped in 0.6.0 (2026-12-10)**:

- **Hosted SPA (`app.monster.work`)**: Railway deploys on every push, so the newest build is already being served and a user "choice" would be fake. The real problem is a stale tab running old JS — the page compares its own build-time `BUILD_COMMIT` stamp (vite define) with the server's via `GET /api/version` and offers a reload when they differ. One toast per version; dismissing is remembered in localStorage and a newer version toasts again (`one-update-toast-per-version` rule).
- **Local server (port 47190)**: a real install, so an opt-in flow — `GET /api/update/check` reports a pullable update, the person chooses, `POST /api/update/apply` runs git pull + npm ci + build (refusing with a sentence on a dirty tree, a non-git install, or live runs that would get their files swapped under them), then the UI offers a reload. The running server keeps serving the old build until it is restarted — a half-finished update never takes the app down.

State machine: `updater.svelte.ts` (`idle | checking | available | downloading | installing | uptodate | error`), modelled on data.monster's (`E:\data.monster`); `UpdateScope` is `'hosted'` when the build bakes a `PUBLIC_API_ORIGIN`, else `'local'`, and `UpdateToast` mounts once in `+layout.svelte` for both scopes.
