---
type: Rule
title: Verify PID before killing/restarting servers
description: When restarting a dev server, first verify the PID of the process actually holding the port — an unverified kill can miss a stale instance from an earlier run. 
tags: [servers, process]
timestamp: "2026-12-05T12:43:44.813Z"
---

# Verify PID before killing/restarting servers

When restarting a dev server, first verify the PID of the process actually holding the port — an unverified kill can miss a stale instance from an earlier run. Evidence: the visual re-check initially reused a stale 5290 server whose SSR still rendered pre-fix copy.
