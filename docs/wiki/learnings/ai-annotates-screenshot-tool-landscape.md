---
type: Learning
title: AI-annotates-screenshot tool landscape
description: "For the goal 'LLM screenshots an image and draws annotations on elements', the fitting tools are: **AInotate** (MCP server + CLI, AGPL-3.0, numbered steps/boxes"
tags: [tools, screenshot-annotation, mcp, vision-llm]
timestamp: "2026-12-06T09:20:31.577Z"
---

# AI-annotates-screenshot tool landscape

For the goal 'LLM screenshots an image and draws annotations on elements', the fitting tools are: **AInotate** (MCP server + CLI, AGPL-3.0, numbered steps/boxes/arrows/labels with smart placement, agent verifies output) and **mcp-screenshot-server** (MIT, `precise_annotate` for pixel-perfect marks from vision-LLM coordinates, `uvx` installable). **Microsoft OmniParser** (25.7k★) provides element grounding via Set-of-Mark overlay, not annotation itself. **llm-agents-for-image-annotation** (Apache-2.0) is a GUI for dataset labeling where agents draw boxes/polygons.

Gotcha: most search hits in this category are the *reverse* direction (human draws, AI reads): shotback, snap, PromptShot, annotaitr, visual-annotator, Agentation, annotaKit, Mesurer. Filter for 'AI draws the annotations'. Also, Google's Gemini Agentic Vision (Gemini 3 Flash) does zoom/crop/annotate natively in-model via code execution — a no-tool alternative.

Querying productsear.ch: plain fetcher chokes on its markdown content type; use `?view=llm&raw=1` with curl and short noun-phrase queries against its API.
