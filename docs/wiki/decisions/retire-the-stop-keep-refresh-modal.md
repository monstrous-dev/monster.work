---
type: Decision
title: Retire the stop/keep refresh modal
description: The 'clusters survived browser close — Stop or Keep?' modal was a zeroshot-era artifact; pi runs are server-owned, so refresh/close never touches them. Decision
tags: [frontend, runs]
timestamp: "2026-12-17T12:50:15.829Z"
---

# Retire the stop/keep refresh modal

The 'clusters survived browser close — Stop or Keep?' modal was a zeroshot-era artifact; pi runs are server-owned, so refresh/close never touches them. Decision: refresh is passive observation, the modal and its `/api/inflight` endpoint are removed entirely, and stopping happens explicitly from the item page.
