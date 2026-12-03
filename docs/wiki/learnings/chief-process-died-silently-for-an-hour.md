---
type: Learning
title: Chief process died silently for an hour; server availability cannot rely on manual starts
description: "A real incident: the chief process died silently and the DB was dead for an hour before anyone noticed. Any remote-control surface (monster.work) must not assum"
tags: [availability, launcher, incident]
timestamp: "2026-12-03T13:26:52.156Z"
---

# Chief process died silently for an hour; server availability cannot rely on manual starts

A real incident: the chief process died silently and the DB was dead for an hour before anyone noticed. Any remote-control surface (monster.work) must not assume the local server was remembered-started.

Design implication: availability must come from auto-start at login (Startup-folder launcher or logon scheduled task) plus a single-instance lock (lock.json) and a job-object-escaping serve launcher, reusing BrowserClaw/chief precedents.
