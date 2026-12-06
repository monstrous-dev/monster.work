---
type: Rule
title: Skill vs sub-agent vs plugin decision rule
description: "When deciding where pi-extension knowledge belongs: **skill** (`~/.pi/agent/skills/` or `~/.agents/skills/`) when the main agent should *know* a workflow/proced"
tags: [pi-extension, skills, sub-agents, plugins, conventions]
timestamp: "2026-12-06T09:06:50.606Z"
---

# Skill vs sub-agent vs plugin decision rule

When deciding where pi-extension knowledge belongs: **skill** (`~/.pi/agent/skills/` or `~/.agents/skills/`) when the main agent should *know* a workflow/procedure (repeated explanations, domain expertise, on-demand loading). **Sub-agent** (`.pi/agent/agents/*.md`) when someone else should *do* it — delegable self-contained work, isolated context, different model, restricted tools, or parallel fan-out. **Plugin** (agent-plugins.org format) only when others should *install* it (registry distribution, bundled skills+MCP+config).

Skill location: `~/.pi/agent/skills/` personal/pi-specific; `~/.agents/skills/` cross-client standard (also read by Claude Code, Cursor); `<project>/.agents/skills/` team-shared in-repo. Content that must be *always* in context belongs in AGENTS.md, not a skill; one-offs warrant none of the three.
