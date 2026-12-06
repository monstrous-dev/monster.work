---
type: Concept
title: "Agent ecosystem map: skills vs plugins vs sub-agents"
description: "Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-plugins.org** is the"
tags: [pi, skills, plugins, sub-agents]
timestamp: "2026-12-06T09:05:05.721Z"
---

# Agent ecosystem map: skills vs plugins vs sub-agents

Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-plugins.org** is the vendor-neutral *packaging* spec built on skills: a plugin = `plugin.json` manifest bundling skills + `mcp.json` (MCP servers); pi consumes these from the plugins.monster registry via `/plugins`.

pi's local dirs are runtime state: `~/.pi/agent/agents/*.md` define **sub-agents** (own model/tools/system prompt, dispatched by `delegate`/managed by `team`) — orthogonal to skills; `~/.pi/agent/skills/` holds user-level skill installs in agentskills format.

Mental model: agents are workers, skills are manuals, plugins are shipping boxes for manuals (+ MCP servers); the websites are the blueprints, the directories are where your workers/manuals live.
