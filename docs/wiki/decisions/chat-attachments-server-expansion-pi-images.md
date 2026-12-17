---
type: Decision
title: "Chat attachments: server-side <file> expansion + pi images, not path references"
description: **Decision (accepted, 2026-12-16).** Every chat composer (managed conductor, direct workbench, work-item chat, work-type dock) accepts pasted files/images and a
tags: [attachments, chat, composer, file-panel, adr]
status: accepted
resource: app/src/lib/server/attachments.ts
timestamp: "2026-12-16T08:48:36.301Z"
---

# Chat attachments: server-side <file> expansion + pi images, not path references

**Decision (accepted, 2026-12-16).** Every chat composer (managed conductor, direct workbench, work-item chat, work-type dock) accepts pasted files/images and an `@` file panel, and every attachment reaches the agent as **real prompt context** — not just a path the model must go read.

## The contract

`ChatMessageInput` (shared zod schema in `chat.ts`) grew three optional fields:

- `images: [{ data (base64, no data:-prefix), mimeType: png|jpeg|gif|webp }]` — max 6, 10 MB each → passed as `ImageContent[]` into pi's `session.prompt(text, { images })` (SDK-native, resize handled by pi's `inputLimits.images.resize`).
- `files: [server paths]` — max 12 — **expanded server-side** into `<file name="…">content</file>` blocks prepended to the prompt text. This mirrors pi's own CLI convention (`file-processor.js`: text files inline, images become base64 ImageContent + placeholder), so the model already reads the shape. Inlining (rather than trusting the agent's read tool) makes the context deterministic and works for the managed conductor whose cwd is app-owned.
- `pasted: [{ name, content }]` — clipboard text files the client already read (the browser never hands out the original path).

## Where expansion happens

`app/src/lib/server/attachments.ts` — `expandAttachments(attachments, root)`: never throws; unreadable/binary/too-big picks are dropped and named in `[not attached — …]` inside the prompt + a short `[attached: …]` suffix persisted on the ledger/transcript user row (never the full blocks — the ledger keeps the words). Relative `files` resolve against the surface's workspace root (item targetProject / project path) and may not escape it; absolute paths (the explorer's outside-workspace picks) are taken as given on this loopback server.

## The @ panel

`FilePalette.svelte` — search mode (default, fuzzy over a cached capped walk of the workspace, skip-listed heavy dirs, `server/filesearch.ts` + `GET /api/files/search`) and explorer mode (`GET /api/files/list`, breadcrumbs, ↑, wanders outside the workspace with an "outside workspace" badge, typing filters the current folder). Surfaces without a single workspace (the managed conductor) open in rootless mode listing registered projects. State machine lesson: [[panel-state-machine-reads-the-real-textarea]].

## Alternatives considered

- Insert `@path` text only and rely on the agent's read tool — rejected: read-tool roots differ per surface (conductor cwd is app home), so the context isn't guaranteed.
- Upload pasted files to a temp dir for the agent to read — rejected: writes into/next to the user's repo, path indirection, and images need base64 anyway.

## Consequences

- pi's session file stores the expanded blocks (pi's business); ledger rows stay lean.
- `promptWithAttachments` = blocks first, words after — on every send path (home.ts, direct.ts, chat.ts).
- Work-type dock takes images only (no project workspace).
