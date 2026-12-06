---
type: Learning
title: pi scans multiple skill locations
description: "Besides `~/.pi/agent/skills/`, pi also scans the cross-client standard path `~/.agents/skills/` (where most of this user's skills actually live: `roblox-*`, `th"
tags: [pi, skills, paths]
timestamp: "2026-12-06T09:05:05.747Z"
---

# pi scans multiple skill locations

Besides `~/.pi/agent/skills/`, pi also scans the cross-client standard path `~/.agents/skills/` (where most of this user's skills actually live: `roblox-*`, `threejs-*`), plus skills contributed by installed packages (e.g. `ponytail`). Skill name+description are injected into the system prompt at startup; full SKILL.md loads on demand.
