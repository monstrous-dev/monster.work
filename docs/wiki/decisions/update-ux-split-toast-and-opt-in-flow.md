---
type: Decision
title: "Update UX is split: toast for the hosted SPA, opt-in update flow for the local server"
description: Asked whether to "just ship the updates and show a toast", the assistant recommended treating the two deployment targets as different problems and began buildin
tags: [updates, frontend, devops, deployment]
timestamp: "2026-12-10T10:11:08.126Z"
---

# Update UX is split: toast for the hosted SPA, opt-in update flow for the local server

Asked whether to "just ship the updates and show a toast", the assistant recommended treating the two deployment targets as different problems and began building both. The user has not yet explicitly confirmed this.

- **Hosted SPA (`app.monster.work`)**: Railway deploys on every push, so the newest build is already being served and a user "choice" would be fake. The real problem is a stale tab running old JS, so a toast is enough. A build stamp is being added via Vite to detect this.
- **Local server (port 47190)**: this is a real install, updated by git pull + npm ci + build + restart. It gets an "Update available → you choose → progress → done" flow.

The local flow is modelled on the state machine in data.monster's `updater.svelte.ts` (`E:\data.monster`).
