---
type: Rule
title: Don't edit server files while another worker is mid-flight
description: When a Phase worker is still running (e.g. committing + shipping 0.12.0), restrict yourself to read-only recon until it lands — otherwise its commit sweeps up h
tags: [concurrency, process]
timestamp: "2026-12-17T09:33:20.632Z"
---

# Don't edit server files while another worker is mid-flight

When a Phase worker is still running (e.g. committing + shipping 0.12.0), restrict yourself to read-only recon until it lands — otherwise its commit sweeps up half-done work from parallel edits. Verified workable in this turn: recon/plan-only while the ship proceeded.
