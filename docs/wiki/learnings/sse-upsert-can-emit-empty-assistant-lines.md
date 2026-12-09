---
type: Learning
title: SSE upsert can emit empty assistant lines
description: "The home chat's SSE upsert accepts any message, including assistant placeholders whose body has emptied out — leaving orphan 'chief' pills in the chat. Fix: fil"
tags: [sse, chat, renderlite]
timestamp: "2026-12-09T00:11:24.696Z"
---

# SSE upsert can emit empty assistant lines

The home chat's SSE upsert accepts any message, including assistant placeholders whose body has emptied out — leaving orphan 'chief' pills in the chat. Fix: filter empty-body assistant lines when building chat history.
