---
type: Learning
title: Pi blocks image attachments on Baudwell models due to models.json config
description: "Although the Baudwell backend accepts images (image tokens are counted, e.g. 456 prompt tokens), Pi's `models.json` lists these models with `input: ["text"]`, s"
tags: [pi, models.json, vision]
timestamp: "2026-12-16T08:24:11.079Z"
---

# Pi blocks image attachments on Baudwell models due to models.json config

Although the Baudwell backend accepts images (image tokens are counted, e.g. 456 prompt tokens), Pi's `models.json` lists these models with `input: ["text"]`, so `pi --list-models` shows `no` in the image column and Pi refuses image attachments. Fix: set `input: ["text","image"]` for the three Baudwell deepseek-v4.1-flash variants.
