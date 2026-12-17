---
type: Rule
title: Pre-flight gates must abort, not just print
description: "During the 0.13.1 deploy, the pre-kill check printed `live runs: [{"id":14}]` (a live run existed) but the command chained into the restart anyway, killing run "
tags: [deployment, safety, restart]
timestamp: "2026-12-17T11:16:08.049Z"
---

# Pre-flight gates must abort, not just print

During the 0.13.1 deploy, the pre-kill check printed `live runs: [{"id":14}]` (a live run existed) but the command chained into the restart anyway, killing run #14 mid-run (settled as 'interrupted by a restart', needs Retry). 

Always do: when a safety check detects a blocking condition, the command must short-circuit and not proceed — never chain (`&&` / sequential statements) a gate check with the destructive action it guards. Name the gate explicitly (check live runs before killing/restarting) and make failure terminal.
