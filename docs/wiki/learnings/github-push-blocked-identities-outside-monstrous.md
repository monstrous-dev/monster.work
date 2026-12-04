---
type: Learning
title: "GitHub push blocked: identities outside monstrous-dev org"
description: Both signed-in GitHub identities (`creatuluw`, `hoipippeloi`) are outside the `monstrous-dev` org with read-only access to `monstrous-dev/monster.work`, and the
tags: [github, push, permissions]
timestamp: "2026-12-04T09:49:43.708Z"
---

# GitHub push blocked: identities outside monstrous-dev org

Both signed-in GitHub identities (`creatuluw`, `hoipippeloi`) are outside the `monstrous-dev` org with read-only access to `monstrous-dev/monster.work`, and the remote repo is empty so forking isn't possible. Push requires either inviting `creatuluw` as a collaborator with Write access, or a PAT with repo scope (e.g. via `GITHUB_TOKEN` in `app/.env`). 10 commits are waiting locally.
