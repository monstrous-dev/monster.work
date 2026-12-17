---
type: Decision
title: One-line installer replaces git-clone wizard (0.9.7)
description: The install wizard told new users to git clone the repo and run npm install/build manually — a developer install. Replaced with real installers (install.ps1/ins
tags: [devops, frontend, installer]
status: accepted
resource: install.ps1
timestamp: "2026-12-15T19:29:30.166Z"
---

# One-line installer replaces git-clone wizard (0.9.7)

The install wizard told new users to git clone the repo and run npm install/build manually — a developer install. Replaced with real installers (install.ps1/install.sh: download zip → install → write required .env for pairing → register launcher → start) and a collapsed one-liner wizard. The app must work from installation alone; no source checkout assumed.
