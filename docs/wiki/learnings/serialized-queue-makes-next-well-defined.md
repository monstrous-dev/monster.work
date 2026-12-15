---
type: Learning
title: Serialized queue makes 'next' well-defined
description: "monster.work's run queue is strictly serialized (default one run at a time), so "what is next" always has a single concrete answer: the head of the queue. This "
tags: [queue, ux]
timestamp: "2026-12-15T10:03:41.233Z"
---

# Serialized queue makes 'next' well-defined

monster.work's run queue is strictly serialized (default one run at a time), so "what is next" always has a single concrete answer: the head of the queue. This makes a one-marker "next-up" visual grammar (option C) viable without ambiguity.
