---
type: Learning
title: Changelog parser test pins the full version list
description: The changelog test asserts an exact ordered list of versions; adding a new release without extending the pin (and keeping newest-first order) fails the suite. E
tags: [changelog, tests]
timestamp: "2026-12-15T15:57:31.611Z"
---

# Changelog parser test pins the full version list

The changelog test asserts an exact ordered list of versions; adding a new release without extending the pin (and keeping newest-first order) fails the suite. Editing the changelog has bitten twice (duplicate `### Added`, ordering slip of 0.9.2 before 0.9.1) — always update the pinned list in the same change.
