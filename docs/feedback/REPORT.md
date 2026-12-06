# UI Audit Report — Gestalt, Progressive Disclosure, Spacing & Grouping

**Date:** 2026-12-06 · **Auditor:** pi (annotate plugin / AInotate, monsterlook house style)
**Scope:** 7 screens of the running app (hosted SPA paired to the local server): Home conductor, Inbox, New item, Runs, Projects, Sessions, Settings.
**Method:** plain screenshots → pixel-measured marks (never guessed coordinates) → ≤6 marks per image → every rendered image read back and verified → every finding fixed in code → this report.

## Deliverables

| File | Screen | Marks |
|---|---|---|
| `audit-1-home.png` | `/` — Chief conductor | 3 |
| `audit-2-inbox.png` | `/inbox` | 2 |
| `audit-3-new-item.png` | `/inbox/new` | 3 (re-issued: a 4th mark, "DETACHED", misread the layout — the grill card *is* adjacent to Spec; it was dropped per verify-and-fix) |
| `audit-4-runs.png` | `/runs` | 3 |
| `audit-5-projects.png` | `/projects` | 2 |
| `audit-6-sessions.png` | `/sessions` | 1 |
| `audit-7-settings.png` | `/settings` | 2 |

Originals in `originals/`, mark specs in `specs/`.

**16 marks, 16 fixes.** All fixes are in the app source; the build, svelte-check and the 500-test suite are green.

---

## 1. Home — `/`

**① DEAD ZONE** (progressive disclosure / figure-ground)
583px of empty canvas between the suggestion chips and the composer — the eye falls into a void between the two active figures.
**Fix:** the empty state now floats centered in the transcript's slack (`margin-block: auto` on `.home-empty`): the greeting pins the top, the ask block takes the middle, the composer rests at the foot. `app.css`.

**② SPLIT GROUPS** (grouping / common region)
The SHORTCUTS card mixed page shortcuts and the composer's keyboard reference in one card, separated only by a silent gap — two unrelated groups wearing one border.
**Fix:** split into two modules — "Shortcuts" (page links) and "Composer keys" (keycaps table). `Rail.svelte`.

**③ STRANDED** (grouping / proximity)
RECENT ACTIVITY sat alone below the reference cards while its live sibling RUNS sat at the top — related modules far apart.
**Fix:** rail order is now *reference → tools → live*: Board, The Chief, Shortcuts, Composer keys, Runs, Recent activity. The live pair sits together at the foot. `Rail.svelte`.

## 2. Inbox — `/inbox`

**① MERGE PAIR** (grouping / consistency)
Two stacked near-duplicate quiet-state cards (the "Queue clear" list card + the PROCESSOR card) — one state wearing two borders with inconsistent anatomy.
**Fix:** when a tab's list is empty the processor line folds into the empty state (`.empty-proc`); the separate `list-foot` card renders only when there are rows. One quiet state, one card. `inbox/+page.svelte`, `app.css`.

**② DUPLICATE FACTS** (progressive disclosure)
The rail's BOARD module repeated the tab counts verbatim — the same facts twice on one screen.
**Fix:** the Rail takes `showBoard` and the inbox passes `false`; the tabs remain the single source of those numbers there. `Rail.svelte`, `inbox/+page.svelte`.

## 3. New item — `/inbox/new`

**① TOO TALL** (spacing / fold)
The Spec textarea stretched to the viewport (744px), pushing the grill card and the File/Cancel actions to the very bottom edge.
**Fix:** the intake grid is content-sized now (`flex: 0 1 auto`): the textarea still grows to match the controls column ("same edge") but no longer drinks the whole viewport. `app.css`.

**② OLD NAME** (consistency)
"pi reads the spec and proposes an **archetype** and profile" — the app's own naming decision says **work types** (never archetype).
**Fix:** "pi reads the spec and proposes a work type." `inbox/new/+page.svelte`.

**③ TRIM** (progressive disclosure)
Four tips, one of which ("Blockers are optional…") points at a field this form only shows when open items exist — a tip about an invisible control.
**Fix:** the tip is gone; the Blocked-by fieldset carries its own help text where it renders. `inbox/new/+page.svelte`.

## 4. Runs — `/runs`

**① OLD NAME** (consistency)
Column header **ARCHETYPE** above work-type keys — the rejected name again.
**Fix:** header renamed to **Type**. `runs/+page.svelte`.

**② RAW ERRORS** (progressive disclosure)
REASON cells showed raw receipts ("Error: ENOENT: no such file or directory, open 'C:\Users\…") — machine truth where a human summary belongs.
**Fix:** the cell shows the first line, "Error: " stripped, capped at ~90 chars; the full string stays in the title attribute and on the item's page. `runs/+page.svelte`.

**③ SAYS DONE** (consistency / one word per fact)
Row chip said **✓ done** while the filter chips above say **passed** — two words for one verdict.
**Fix:** a finished run is **passed** everywhere. `runs/+page.svelte`.

## 5. Projects — `/projects`

**① TOO WIDE** (spacing / measure)
The Name and Folder inputs stretched across the full canvas — a form reading as a banner.
**Fix:** the register form gets one comfortable measure (`max-width: 640px`). `app.css`.

**② WHY DISABLED** (feedback / affordance)
Register project was disabled with no word as to why.
**Fix:** when a field is missing, a muted inline line names it: "A name and an existing folder are required." `projects/+page.svelte`.

## 6. Sessions — `/sessions`

**① EMPTY COLUMN** (progressive disclosure)
A STATUS column that showed "—" for every inactive row: 150px of dashes for one rare badge.
**Fix:** the column is gone; "active" is a badge on the conversation title where it means something. `sessions/+page.svelte`.

## 7. Settings — `/settings`

**① OFF GRID** (gestalt: continuity / common line)
The settings content was a centered 760px island — its left edge ~310px right of every other page's, breaking the page-to-page starting line.
**Fix:** `margin: 0 auto` → `margin: 0`; same left edge as the rest of the app. `app.css`.

**② DEAD SPACE** (spacing)
~750px of canvas below the Connection card.
**Fix:** resolved with ① — the content joins the page grid, so the remaining canvas reads as the same bottom slack every list page has, not as a misplace. (A settings page is top-anchored by convention; no filler was added.)

---

## Principles applied

- **Progressive disclosure** — one glanceable line (run reasons), details on demand (`title`, item page); facts said once (inbox board/tabs); tips about visible controls only; no columns that are always empty.
- **Gestalt** — proximity/common region (rail regrouping, merged quiet state, split shortcut groups), continuity (settings back on the shared page grid), consistency (one word per fact: *passed*, *work type*).
- **Spacing & grouping** — balanced empty-state figure on the conductor; forms at a readable measure; no silent dead bands.

## Verification

- `svelte-check`: 0 errors, 0 warnings.
- `vitest`: 500/500 tests pass (43 files).
- `npm run build`: green (adapter-node; hosted SPA deploys separately via Railway).
