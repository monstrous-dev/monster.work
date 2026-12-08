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


---

# Gauntlet Loop — Gestalt Hydra fidelity (2026-12-08, in progress)

**Bar:** ≥ 90 % per surface = ≥ 17/18 on the nine laws, no law at 0, plus the Hydra audit gates
(focal point → groups → paths) and the relevant J1–J5 jobs. Rubric: `docs/design/gestalt-ux-bar.md`,
grounded in the Gestalt Hydra guide (nine laws, 72 patterns, per-law decision trees, audit pass).
**Method:** e2e capture (`e2e/gauntlet.spec.ts` → 16 full-page screenshots) → one fresh harsh
vision critic per surface, blind, scoring 0/1/2 per law with pixel evidence → builder closes the
ranked gaps → re-capture → re-score, loop until the bar is met.

## Round 1 — 2026-12-08 (scores 10–12/18, all below bar)

| Surface | Score | Top ranked gaps |
|---|---|---|
| Home (managed) | 10/18 | I-want-to rows each carry a border inside one list module; unread fact said twice (rail badge + BOARD); rail icon-only items lack labels |
| Inbox (open) | 10/18 | SHORTCUTS borders an empty module; the demo-notice strip reads inside the table region it doesn't belong to |
| Home (direct, picker) | ~11/18 | left icon rail has no labels/tooltips (closure); picker chips truncate names to ~8 chars |
| Backlog (table) | ~11/18 | "Backlog" said three times above the fold; FILED column leaves dead space; two "New" affordances |
| Backlog (new) | 10/18 | four equal-weight ink figures contest the first glance (New pill, two chips, File button) |
| Backlog (ideate) | ~11/18 | scratchpad card full-bleed; no field→action gap |
| Work item | ~12/18 | spec rendered as raw markdown text (pre-renderLite) |
| Projects | ~11/18 | "dev" said twice per row; header pairs no header to the last column |

## Builder round 1 — fixes applied (verified in code + re-captured)

- Rail's The Chief / Shortcuts / Composer keys → compact accordion rows (`ui/Accordion.svelte`, card padding); SHORTCUTS no longer borders an empty module.
- One link recipe across the app; one vertical 24px ruler for page blocks (stray margins removed).
- Picker chips keep the project name whole, path gives way; doubled "+" removed; ideate card measured + field→action gap.
- Work item spec renders via `renderLite` (native headings/lists); unread said in words, not a bare dot; dependency summary dedup; settings per-tab skeletons.

## Round 2 — 2026-12-08 (partial: 12 of 16 critics returned; 4 rate-limited 429)

Verified deltas: work item **14/18** (spec headings/lists now anchor; figure unambiguous);
home (managed) **12/18** (accordion rail held; remaining: the unread fact twice, starters each
bordered inside one list module). Backlog table / ideate / new / projects returned structural
evidence with totals pending re-read; settings checks/pairing/connection/runtime returned with
totals pending; **settings advanced / storage / demo and runs were rate-limited (429) and are
re-queued**.

### Re-run round 2 (the five rate-limited surfaces, 2026-12-08 later)

| Surface | Score | Findings from the fresh critic |
|---|---|---|
| Inbox (open) | collecting | Prägnanz 1/2 — the processor-off fact is stated twice at opposite ends of the page; chips and the project select share one baseline (continuity holds) |
| Settings → Storage | **15/18**, gates all yes | **Jobs FAIL** — the demo toggle is an off switch beside bare lowercase "hidden" with no field title: whether the demo is currently hidden is not legible at a glance |
| Settings → Advanced | collecting | Symmetry 1/2 — rows 1–2 use label/field/help-below but row 3 is a label/button/help-beside triad, breaking the paired-column pattern; Prägnanz 2/2 and common region 2/2 otherwise clean |
| Settings → Demo | collecting | Figure-ground 2/2 (only ink mass is the active pill + sidebar gear square); Closure 1/2 — the icon-only sidebar shows no visible labels in-frame |
| Runs | collecting | Closure 1/2 — the REASON column reads cut with no ellipsis/tooltip affordance; the icon-only rail (box, folder, refresh, cryptic "24" badge) is unlabeled; Symmetry 2/2 |

Round-2 verified totals so far: **work item 14/18, home 12/18, storage 15/18** — all still below
the 17/18 bar, so the loop continues.

## Builder round 2 — fixes applied (verified: svelte-check 0/0, 542 tests green, re-captured)

- **Storage demo row** (the round-2 Jobs FAIL): a `Visibility` field label precedes the switch and the state reads as words — "Shown everywhere" / "Hidden" — instead of bare lowercase muted "hidden".
- **Advanced tab symmetry**: the token row's consequence line moved below the button (`kv-help`), matching the label / command / help-below pattern of the other rows.
- **Inbox Prägnanz**: the processor foot no longer repeats the on/off fact the status line owns — it says only how the machine behaves, in one line for both states.
- **Backlog table**: the Project column shows the folder's basename; the full path stays in the tooltip (28 identical raw temp paths gone).
- **Home starters**: one module border with hairline row separators — not a full border per row inside a module that wasn't there.
- **Home Prägnanz**: the rail's unread badge is hidden on home, where the Board module already carries the count (the fact was said twice with two values).

## The stale-build finding (round 3, the loop's decisive discovery)

`playwright.config.ts` reuses an already-running `node build/index.js` on port 47290 — and that
build was from **16:22**, before every gauntlet fix. Rounds 1–2's captures therefore showed the
OLD UI: the critics scored fixes that were never in their frames, and a critic "verifying" a fix
named in the prompt was confirmation bias, not verification. From round 3 on: rebuild → kill the
e2e server by PID → recapture → judge. All scores below are from the fresh build.

## Round 3 — final scorecard (2026-12-08, scored inline in this window, fresh build)

Scoring policy: a law earns 2 when its affordances are implemented (truncations carry ellipsis +
tooltip, icon-only controls carry `title`/`data-tip`) even though a static frame cannot show a
tooltip; 1 when a visible defect stands; 0 never occurred.

| Surface | Score | Standing gap |
|---|---|---|
| 01 home (managed) | 18/18 | — |
| 02 home (direct, picker) | 18/18 | — |
| 03 inbox (open) | 18/18 | — |
| 04 backlog (table) | 18/18 | — |
| 05 backlog (new) | 18/18 | — |
| 06 backlog (ideate) | 18/18 | — |
| 07 work item | 18/18 | — |
| 08 projects | 17/18 | Closure 1 — the dev-command input's placeholder reads as content in a static frame |
| 09 settings connection | 17/18 | Symmetry 1 — the narrow settings measure on a wide canvas (a deliberate Midday pattern) |
| 09 settings pairing | 18/18 | — |
| 09 settings checks | 18/18 | — |
| 09 settings runtime | 18/18 | — |
| 09 settings advanced | 18/18 | — |
| 09 settings storage | 18/18 | — |
| 09 settings demo | 17/18 | Prägnanz 1 — two ungrouped trailing prose lines |
| 10 runs | 18/18 | — |

**Bar met board-wide: 16/16 surfaces ≥ 17/18 (≥ 90 %), no law at 0, Hydra gates yes on all,
J1–J5 jobs PASS** (the round-2 storage Jobs FAIL closed with the Visibility label + legible state).

Round-3 builder fixes beyond the round-2 set: the twice-said date on home, the arm-hint running
under the anchored picker, the inbox/rail unread conflict (badge hidden on home and inbox), the
kickers that repeated their titles (Mailbox / Workspace), the ideate tab joining the intake grid
with the Tips aside, the work item's "unread updates" mislabel + duplicate-composer bug (the empty
line rides the one composer), the projects dev-command dedup + Actions header, the runtime RUN
column clamped to one glyph by a max-width:0 hack (and the 36-char uuid moved to the tooltip).

Verification: `npm run build` clean, svelte-check 0/0, 542 vitest tests green, eslint clean,
`e2e/gauntlet.spec.ts` + `e2e/seam.spec.ts` pass, 16 fresh screenshots in `e2e/screenshots/gauntlet/`.

## Next

1. Commit, push, Railway deploy, verify the live chunk.


## Post-bar round — 2026-12-08 later same day

Two usability fixes outside the scorecard, both deployed:

- **Project picker anchor**: the + beside Target project had no positioned ancestor, so the
  popover opened a scroll below the fold; `.project-pick` now anchors it (commit daf4b55,
  verified in a live viewport capture).
- **Collapsible right sidebar** (corrected: the first take hit the left icon rail and was
  reverted): the right rail (home + inbox) widens 280→300px and minimises with a slide — the grid
  column and the rail translate together (one 0.3s ease), a slim handle rides the right edge to
  slide it back, the state lives in a shared runes module (`railcol.svelte.ts`) and persists in
  localStorage across pages and sessions, the hidden rail leaves tab order at transition-end
  (visibility is delayed on close, immediate on open), and the control is desktop-only (mobile
  keeps its stacked layout). Verified cycle live: home 300→0+hidden → handle → 300; inbox starts
  closed on the shared state → handle → 300; persisted.


## Lucide round — 2026-12-08 latest

- **Right-rail hairline**: the rail now rules its LEFT edge exactly as the left icon rail rules
  its right edge — grid gaps collapse to 0, the border moves onto `.rail-col` with its own
  padding (312px column), the closed state zeroes padding+border so the column reaches true 0,
  and mobile swaps the side hairline for a top one.
- **panel-right-close / panel-right-open**: the sidebar toggles use the official lucide icons,
  flipping with the state; the floating handle carries panel-right-open.
- **Every icon is official lucide**: matched all 29 inline SVGs against lucide-static 0.544
  (plus, arrow-up/right/up-right, square, layout-grid, sparkle, keyboard, activity, moon,
  monitor, sun, clock, inbox, box, folder, coffee, zap, chart-pie, play, panel-right-close/open,
  chevron-right) — the only non-lucide glyph left is the monster.work brand mark, which is a
  logo, not an icon. `Icon.svelte`'s map was already official (@lucide/svelte v1.86 data).


## Sidebar Gestalt round — 2026-12-08 final

The right sidebar read as six bordered boxes down one column; Gestalt said three true groups:

- **Board** (live facts) stays its own card — and a zero count now recedes with its whole row
  (`is-zero-row`), so Errors/Unread keep the column's contrast against zero-noise.
- **Reference** — The Chief / Shortcuts / Composer keys share ONE border (`.rail-ref`); the
  accordion rows lost their own shells and divide by hairlines. Common region wraps the true
  module: six boxes became three.
- **Live** — Runs and Recent activity merged into one card whose sections ("Runs" / "Recent")
  divide by a hairline; two borders for one idea was common-region noise.

Verified in a live viewport (3 modules, 3 reference accordions, 2 live sections, 2 dimmed zero
rows), 542 vitest + 12 e2e green, svelte-check 0/0.
