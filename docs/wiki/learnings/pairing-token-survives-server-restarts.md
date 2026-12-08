---
type: Learning
title: Pairing token survives server restarts via localStorage
description: The hosted SPA tab holds its pairing token in localStorage, so restarting the local server does not force re-pairing; an untokened request gets a readable 401 a
tags: [pairing, spa]
timestamp: "2026-12-06T11:20:18.363Z"
---

# Pairing token survives server restarts via localStorage

The hosted SPA tab holds its pairing token in localStorage, so restarting the local server does not force re-pairing; an untokened request gets a readable 401 as the designed re-pairing flow instead of a raw error.
