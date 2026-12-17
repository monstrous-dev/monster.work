# Changelog

What monster.work shipped, newest first. Versions follow semver: Major (breaking changes),
Minor (new features), Patch (fixes). Every release groups its notes under
Added / Changed / Fixed.

## [0.16.2] - 2026-12-17

### Fixed

- **The ledger row speaks the same truth as the Delivered card** — a parked run's summary carried
  the approval-park wrapper ("…the run is paused until you decide. Worker's report: …") long after
  the run settled; the ledger row and the feed now show the worker's report without the stale
  pause wrapper, and the park receipt carries it no more.
- **The note composer lives beside the feed it feeds** — it sat inside the run ledger implying
  "a note about this run"; it moved to the Updates card in the sidebar.
- **Settled items go quiet** — the BLOCKED BY card and the SFE assignment line hide once an item
  is done (nothing can block or assign it anymore), and the delivery select is read-only.
- **The Delivered card links the full report** and its kicker drops the level (the head chip and
  the rail already say it).
- **The chat footer speaks plainly** — "the assistant reads this spec and reasons locally — it
  never runs anything" instead of chief jargon.

## [0.16.1] - 2026-12-17

### Fixed

- The Delivered card's summary is clean prose — the worker's markdown headings and emphasis
  marks are stripped for the headline (the receipt keeps the original).

## [0.16.0] - 2026-12-17

### Added

- **The walk's journey renders on the item page** — per-node outcome chips (build / reviewers /
  scripts, in walk sequence, repair loops noted) on the delivered, failed, and approval-gate
  surfaces: the person sees the path, not just the status.
- **A done item opens on a Delivered verdict card** — the run's own summary, the walk's journey,
  and the delivery note at the top of the page, instead of burying the outcome in the ledger.

### Changed

- **The spec is disclosure, not a wall** — the item page shows a quiet summary header (goal,
  requirements & criteria) with the full spec behind it; full-open only while the spec itself is
  being shaped.

## [0.15.1] - 2026-12-17

### Added

- **The walk's journey renders on the item page** — per-node outcome chips (build / reviewers /
  scripts, in walk sequence, repair loops noted) on the delivered, failed, and approval-gate
  surfaces: the person sees the path, not just the status.

### Changed

- **The spec is disclosure, not a wall** — the item page shows a quiet summary header (goal,
  requirements & criteria) with the full spec behind it; full-open only while the spec itself is
  being shaped. A done item now opens on a **Delivered** verdict card — the run's own summary,
  the walk's journey, and the delivery note — instead of burying the outcome in the ledger.

- **The board's groups are enclosed regions** — Needs you / In flight / Filed each read as their
  own quiet place (hairline + subtle surface + the head inside), instead of floating headers over
  an undivided surface. The Recently done card keeps its enclosure; the board divides by region.

### Fixed

- **Approving across a restart settles the ledger too** — the gate-less approve fallback (a run
  parked at the approval gate, the server restarted, then you approve) updated the item to `done`
  but left its run row stuck at `review` forever (run #22). The fallback now settles the parked
  run row with the item.

## [0.15.0] - 2026-12-17

### Added

- **Everything survives restarts and closures** — the process graph walks no longer die when the
  server restarts:
  - A run parked at your approval gate **stays parked** — the boot reconciliation leaves it for
    you, and Approve/Reject work across the restart (the gate-less delivery fallback settles it).
  - A run interrupted **mid-work resumes**: the walker is restored from the receipt's saved state
    (current node, loop count, notes, per-node outcomes), the worker session continues via
    `forkFrom` (the whole history rides along), and a continuation prompt tells it exactly where
    it left off. The walk state persists after every node, so a crash loses only the node in
    flight.
  - The shutdown sweep aborts sessions for hygiene but **settles nothing** — the boot sequence
    (skip resumable walks → resume them) is the single source of continuity. Explicit per-run
    stops still settle failed immediately.
- Verified in the browser: an item walked, parked, survived a full server rebuild + restart, and
  was approved through the UI afterwards.

## [0.14.3] - 2026-12-17

### Fixed

- **The session page serves pi transcripts** — /session/<item> read the zeroshot ledger only, so
  pi-era runs showed "No transcript for this run". Pi runs now read the session file their receipt
  names (live runs via the runner's in-flight map, settled runs via the receipt), and the page
  renders the real conversation during and after the run.
- **The in-flight "Sessions still running" modal is actually gone** — a working-tree revert had
  resurrected it after its removal shipped; the removal re-landed (refreshing never interrupts a
  live run).
- `app/AGENTS.md` now states the build guard for every agent working in this checkout.

## [0.14.2] - 2026-12-17

### Added

- **A durable pi-run log — and the /logs tail reads it** — pi runs now append their
  session-event lines to `run-<id>.pilog.txt` beside the spec and receipt, and
  `GET /api/runs/[id]/logs?tail=N` serves them exactly like zeroshot-era logs (the live view
  stays on the item page's SSE tail). Runs from before this change answer with the honest
  "no engine record" — they predate the file.

## [0.14.1] - 2026-12-17

### Fixed

- **Refreshing the app never touches running jobs — and neither does anything else** — the
  "Sessions still running / Stop all" reopen modal is retired: it was a zeroshot-era ask ("clusters
  survived the browser being closed — keep or stop?"), but pi runs are server-owned; a refresh or a
  closed tab never touches them. The modal, its endpoint and its client call are deleted; a refresh
  during a live run just shows the board with the running card and the live tail. Explicit stops
  stay available through the run ledger's stop route.

### Changed

- **The approval gate is redesigned** — it was a tiny decision box floating in a full-viewport void
  (its styling predated the gate moving into the item's card stack). Now it reads as a decision
  surface: headline, the walk's per-node outcomes as verdict chips (worker / reviewers, final
  loop), repair-loop count, delivery note, and the Approve/Reject pair bound to the evidence.
  Spec: docs/design/spec/work-item-approval-gate.md.
- **The prod server is chunk-corruption-proof** — `start.mjs` eagerly imports every server chunk at
  boot, so a racing build can no longer break unloaded routes mid-flight (the root cause of
  today's three "Failed to fetch"/CORS incidents). `app/AGENTS.md` now forbids `npm run build`
  outside the deploy flow; pi workers' check contract names lint/typecheck/tests only.

## [0.14.0] - 2026-12-17

### Added

- **Sequential-prompt guarantee in the pi runner** — a node's session is prompted only when idle
  (repair/re-entry aborts and awaits first), with pi's `streamingBehavior` queueing as a last-resort
  safety net. Fixes run #13's "Agent is already processing" failure on feature graphs; a regression
  test proves the walker catches the bug.

### Removed

- **The zeroshot engine** — `zeroshot.ts`, the bundled cluster profiles, the idle watchdog, and the
  processor's engine dispatch are gone: every work type runs on the embedded pi runtime, and the
  per-type engine select is retired (legacy stored values are ignored, never routed). Shared runner
  helpers moved to `run-support.ts`. Legacy-run rendering is preserved: prose cleaners, ledger
  readers, and chat-from-ledger seeding stay, and historical receipts keep displaying.

## [0.13.1] - 2026-12-17

### Added

- **A durable log for pi runs — and the /logs tail reads it** — pi runs now append their
  session-event lines to `run-<id>.pilog.txt` beside the spec and receipt, and
  `GET /api/runs/[id]/logs?tail=N` serves them exactly like zeroshot-era logs (the live view
  stays on the item page's SSE tail). Runs from before this change answer with the honest
  "no engine record" — they predate the file.
- **Pick the model per work type — and a default for all of them** — Settings' Runtime tab is now
  the **Agent** tab (old `?tab=runtime` links still land there) with a **Default model** select
  drawn from pi's catalog; every work type gets its own **Model** select whose placeholder reads
  "Default (<the default>)" — empty inherits, a choice overrides. Precedence: work-type model →
  settings default → pi's own default, resolved once per run and logged into the run log. Models
  apply to `engine: pi` runs; zeroshot types show a hint.

### Removed

- **No more terminal windows — sessions open silently in the app** — the "Open session in
  Terminal" button and its `POST /api/runs/[id]/terminal` route are gone (they spawned `wt`/
  `cmd` windows on purpose; the app must never show one). Sessions open via **Chat**, which
  forks a pi run's real session or seeds a zeroshot-era run's ledger transcript into a
  chief-style chat. All other spawn sites were audited: every one already spawns with
  `windowsHide: true`.
- **The recent-runs table on Settings → Runtime** — the tab keeps its runtime rows (pi, zeroshot,
  processor, live runs, direct-mode access, concurrency); finished runs stay in the /runs ledger,
  which is the one place run history lives. The `recentRuns` payload left `GET /api/harness` too.

## [0.13.0] - 2026-12-17

### Added

- **The graph interpreter — every work type now runs on the embedded pi runtime** — `pirun.ts`
  gained a generic, spec-driven walker: entry node, labeled `pass`/`reject` routing, unlabeled
  out-edges firing in parallel, join-on-all-predecessors, repair loops bounded by the spec's
  `maxRepairLoops` (past the cap: forced advance to your approval with the rejections attached),
  script nodes via exit codes, the approval gate pausing a run mid-walk, and delivery through the
  existing contract. A graph authored at /work-types that was never seeded runs unchanged —
  proven by a custom worker → script → reviewer test. Feature and bug-fix are now `engine: pi`.
- **Per-node receipts** — a run's receipt carries `nodes[]`: each node's key, kind, verdict or
  exit code, session file, and output tail — every head's transcript is one click away.

### Changed

- **The brevity contract** — pi runs now carry an explicit output style in their system prompt:
  act first, narrate only decisions worth recording, one-line progress, and a compact final
  report (`What changed / Verified how / Notes`). Reviewers end with their verdict plus at most
  three one-line reasons; thinking never reaches the live tail — it stays in the session file.

## [0.12.0] - 2026-12-17

### Added

- **Work types can run on the embedded pi runtime** — the work-type controls gain an Engine
  select: `pi` (native sessions, transcripts, resume) or `zeroshot` (the legacy CLI, still the
  default everywhere except chore, which seeds to `pi`). A pi run executes in the server
  process on the app's own pi runtime — its session events are the liveness signal, its
  transcript is the receipt (`sessionId` + `sessionFile`), and its turn completion is the
  settlement, under the work type's usual timeout ceiling. The zeroshot path is untouched.
- **Live run tail on the work item page** — while a run is live the item's Execute card now
  shows what the run is doing: the last ~30 lines of the item's run-log stream, quiet 12px
  mono, auto-scrolling, cleared when the run settles. Both engines feed the same stream, so
  the tail is engine-agnostic.

### Fixed

- **Terminal/Chat resolve pi-run sessions** — the item page's Open-session-in buttons and the
  `/session` transcript page work off the run receipt's `sessionId`/`sessionFile`, so a pi
  run's session opens in a real terminal (resumed by file) and forks into a continuable chat
  exactly like a zeroshot run's.
- **Work-type settings actually save** — the save button posted to a PUT-only API, so every
  settings save (engine, delivery default, auto-run, timeout, cluster config) failed with
  405; the client now speaks PUT.

## [0.11.2] - 2026-12-17

### Fixed

- **A lost local server is no longer a dead end** — the board's and inbox's "Lost the local
  server" strip was one red sentence with nothing to do. It now says what the server is and
  carries the two ways out: **Retry now** (the page re-asks) and **Start monster.work** (the
  launcher probes healthz and starts the server when it's down — the same action the pairing
  gate offers). While disconnected the board's empty groups read "—" instead of lying "nothing".

## [0.11.1] - 2026-12-17

### Fixed

- **The in-flight modal closes again** — the "Sessions still running" dialog rendered bare
  (`<InflightModal />`, no `onclose`), so Keep them running, Stop all and the last row's Stop
  could never dismiss it; the full-screen overlay stayed up and every button on the page read as
  dead. The modal now owns its own visibility and closes itself on every way out — `onclose`
  remains a signal for callers, never the only way out.
- **A failed item reads as a verdict, not a wall of text** — the Outcome card now carries the
  failure story top to bottom: which run and how long it ran (a mono meta row), the cause, what
  the run got to before it stopped (the recap's own one-liner, skipped when the card already
  shows the run's words), and the recap's suggested next step. The full recap stays folded on a
  failure too — the card is the summary, the recap is the evidence, one click away.

### Changed

- The header's "Open session in" hint is one short line (was a three-line sentence).

## [0.11.0] - 2026-12-16

### Added

- **The right sidebar on every page** — the app shell now draws the sidebar column on every route,
  and each page's secondary content lives in it: a work item's Execute / Item / Close / Updates
  cards, a work type's chat dock, the intake's Tips and "what happens next" pipeline, the Tools
  page's project composition maps, the Runs status filter, a session's Run picker and connection
  state, the sessions page's new-chat card, the projects registry note, the settings section nav
  and the error page's way back.
- **An app header, modelled on data.monster's** — browser-style back / forward buttons, the
  section context chip, and the actions (notifications bell, theme toggle, settings) at the right
  end of the content column's header band. The breadcrumb bar is retired.
- **Pick a project first** — opening the intake's New tab with no project selected fires a
  project-picker modal (search, recent chips, browse-and-register) before the form.
- **A sidebar footer** — "work in progress · vX.Y.Z", bottom-right of the sidebar.

### Changed

- **No more page eyebrows** — the small kicker above every page title is gone; the header's
  section chip names where you are.
- **Equal content gutters** — the content column now has the same gutter on both sides, set once
  by the global layout (`--content-gutter`), so every page is centred in its column.
- **A taller header band** — 40px + hairline (was 32px), with slightly larger controls.

## [0.10.1] - 2026-12-16

### Added

- **A breadcrumb bar** — every page now carries a header bar at the top of its content column that
  says where you are: `Work / Board`, `Chief`, `Inbox / Urgent`, `Inbox / <item title>`,
  `Runs / Session / <title>`, `Settings / Runtime`, and so on. Parent crumbs are links, the
  current one is the leaf. Long titles clip to one line.

### Changed

- **One shared shell in the layout** — the left rail, the centred content container and the right
  sidebar are drawn once by `+layout.svelte`; pages only render their content blocks. The right
  sidebar's collapse toggle, its strip and its content slot live there now (the board, the Chief
  and the Inbox hand their sidebar in through `<PageRail>`), so no page can drift off the shared
  content column.
- **The Chief's transcript and cards share the page content line** — the top kicker, greeting
  card, empty state, message text, composer and footer now all start on the same column as every
  other page's first column (the old gutter offset sat the kicker 30px left of the card).

### Fixed

- **Closing the sidebar no longer spawns a horizontal scrollbar** — the reopen button's tooltip
  opened to the right of the strip at the viewport edge, leaving ~100px of invisible overflow; it
  now opens left.

## [0.10.0] - 2026-12-16

### Added

- **Chat attachments** — every chat box (the Chief, the direct workbench, a work item's chat,
  the work-type dock) takes files as context now. Paste a screenshot and it attaches as an
  image the agent actually sees; paste a text file and its content rides with the message.
  Attached items show as chips above the composer, each with an × to remove.
- **The @ file panel** — type `@` in any composer and a search panel opens over the project's
  workspace: fuzzy matching narrows as you type ("filese" finds `filesearch.ts`), arrows and
  Enter attach, Esc closes. `browse…` turns it into a real file explorer — click through
  folders, go up past the workspace (it says "outside workspace" when you do) and attach
  anything on the machine. Attachments reach the agent as real content, not paths it must go
  read: text files inline as `<file>` blocks (pi's own convention), images as native image
  content on the prompt.

### Changed

- **Direct sessions live in the rail** — the workbench's session controls (switch, new,
  rename, delete) moved from a bar over the transcript into the right rail's Sessions panel,
  so the direct chat keeps the managed chat's exact gutter.

## [0.9.7] - 2026-12-15

### Added

- **A real installer** — the pairing gate's wizard walked new users through git clone + npm
  install + six manual steps (an app folder nobody has). Now: repo-root `install.ps1` (Windows)
  and `install.sh` (macOS/Linux) do the whole thing — download the app as a plain zip (no git),
  install dependencies, build, write `APP_ORIGIN` so app.monster.work can pair, register the
  monster:// launcher and logon autostart, start the server and open the app. The wizard collapses
  to three steps: Node check → one line per OS → connect. Re-running the installer updates the app.

## [0.9.6] - 2026-12-15

### Fixed

- **Every settled run keeps its ledger reachable** — a run closed by the stall watchdog with no
  verdict (runId null) used to orphan its cluster ledger: /session, /logs, the terminal and the
  chat seed could never find it again. The settle pass now sweeps settled rows without a run id
  and claims the matching cluster ledger by item title + start-time window (nearest start wins,
  claims are exclusive, live runs untouched) — historical orphans repair on the first boot tick.

### Changed

- **The chief gutter, everywhere** — the workbench transcript column reads 30px deeper than
  main's padding; every page now keeps that same left inset on desktop, so the content column
  starts on one line across all surfaces (item, settings and intake wrap in the shared .page).

## [0.9.5] - 2026-12-15

### Added

- **The work item page's session actions become a top-right panel — with a continuable chat** —
  "Open session in: Terminal · Chat". Terminal stays what 0.9.2 shipped (wt/cmd resuming the
  worker's session file when one exists). Chat is new: `POST /api/runs/[id]/chat` seeds a fresh,
  app-owned pi session in the project folder whose first message carries the run's FULL ledger
  transcript (capped at 40k chars), registers it as a direct session, and opens `/chat/<key>` —
  a chief-like canvas (same wire, markdown-lite transcript, send/stop) where the person continues
  the run's work. zeroshot launches pi workers `--no-session`, so there is no worker file to fork:
  the ledger seeds, the fork path stays for a future zeroshot that persists sessions.
- `GET /api/direct/sessions/<key>` — one row, so the chat page titles itself.

### Fixed

- **The runs ledger reconciles verified-but-unsettled runs** — a failed run whose validator
  approved the work now reads "Validator approved the work — the run settled as failed, so the
  delivery went out as a pass-with-warning" instead of a raw log crumb (the earlier board showed
  "failed" beside an Updates feed that said "passed").
- A terminal/chat open on a sessionless run now says so honestly ("zeroshot launches workers
  `--no-session`") instead of spawning a terminal that cannot resume anything.

## [0.9.4] - 2026-12-15

### Fixed

- **Board's Recently done rows read like rows again, not markdown dumps** — the recap's raw text
  ("## Source prompt …") used to render straight into the row and squeeze the item title to
  "Ad…". Each done row now shows the title plus one clean recap sentence (the first real line
  from "Where we are"/the shorthand bullets; the echoed Source prompt is skipped) and the title
  keeps a readable minimum width. New `recapSentence` in prose.ts, unit-tested.
- **Mobile settings overflow** — a nested settings section sized to its content (flex-start
  column), so a wide table inside poked past the panel at 390px; sections now stretch to the panel,
  and the Runs-at-once select is capped to its row.
- **Contrast** — the muted tag chip color `--tag` was 3.18:1 on its chip background at 11px;
  now #666666 (5.09:1, matching table heads).
- **Heading hierarchy** — markdown section headings rendered as h5 under an h1 (a 1→5 jump);
  now h2 — the same styling, a valid outline.
- **Long inline code wraps** — a command or path in a `code` chip (e.g. the copy setup line in
  Settings → Runtime) overflowed its container at 390px; chips now cap to their line and wrap.

### Changed

- **Target sizes** — the runs table's expand chevrons, work-type version tabs, the segment
  toggle, link buttons and the chat composer's Send all meet the 24px minimum target.

## [0.9.3] - 2026-12-15

### Added

- **Settings → Runtime: raise the parallel-runs ceiling to 8, and make it safe** — the cap now
  means how many DIFFERENT projects may run in parallel: one cluster per working tree, whatever
  the number says. The processor skips (never refuses) queued items whose project already has a
  live run, the manual run route answers 409 with the same sentence, and both read one predicate
  (`hasLiveRunOnProject`). The default stays **1 — one run owns the working tree**.

### Fixed

- The changelog parser test now pins `0.9.2` and `0.9.3`.

## [0.9.2] - 2026-12-15

### Added

- **The work item page can open a run's session in two more surfaces, from the header** —
  next to the badges sit two actions: **Open chat** (the run's full pi transcript at
  `/session`, which follows a live run) and **Open in terminal** — a real terminal on this
  machine (`wt.exe`, `cmd start` fallback) running `pi --session` on the worker's actual pi
  session file, so a person can read the run live and take the wheel by hand. The session is
  resolved from zeroshot's own per-run message ledger (raw `"type":"session"` events → the
  worker's last session id → the file in pi's per-folder store; bare id when the store is
  missing). New `POST /api/runs/[id]/terminal`, unit-tested (`session-terminal.test.ts`, 9
  tests) — which also caught and fixed a latent bug: the transcript-artifact fallback could
  never yield a session (a non-iterable was silently swallowed).

### Changed

- **A running board card shows it** — a soft highlight sweeps clockwise around the card's
  hairline border (masked 1px conic ring, zinc-on-zinc, 2.8 s, honors
  `prefers-reduced-motion`), so the live run reads at a glance without any color added.

## [0.9.1] - 2026-12-15

### Fixed

- **Browse… works again: the folder picker no longer crashes before returning the picked path** —
  `FolderPicker.exe` is a windowed executable the server spawns with piped output and no console, and
  `Console.OutputEncoding` throws `IOException: The handle is invalid` in exactly that setup — so
  every successful pick died at the last step and the dialog reported the crash instead of the
  folder. The result is now written as UTF-8 bytes straight onto the stdout pipe (no console APIs),
  verified under the server's own spawn conditions (old code crashes, new code returns
  `E:\dæta.münster` intact). As a safety net, a native-picker crash within the first 3 seconds —
  before any dialog could have opened — now falls back to the PowerShell Explorer-style picker
  instead of surfacing the crash; a slow failure (a real dialog was open) is still reported.

## [0.9.0] - 2026-12-15

### Added

- **SFE scans run in the background, and the sidebar tells you when a map is done** — the SFE CLI
  now runs as a queued background job (one at a time, deduped per project) instead of blocking a
  request or needing a click. Switching the SFE tool on queues every registered project; a new
  project, a stale map (periodic sweep), a grilling request and a completed run all refresh maps in
  the background too. When a scan finishes — or fails — a notification appears in the sidebar: a
  bell with an unread badge opens the tray, and a small card beside the rail announces a new map
  ("SFE map updated — <project>: N surfaces · N core features · N entities in N ms"). Quiet
  background refreshes that changed nothing stay silent; the current page refreshes its counts when
  a notification arrives.
- **Projects page: Run SFE and view the SFE document** — while the SFE tool is on, each project
  row gets a **Run SFE** button that triggers the CLI in the background and reports when the map is
  updated. Once `.monster/sfe.json` exists, **View document** opens the map as a readable SFE
  document (scanned time, counts, links, Surfaces / Core Features / Entities with evidence paths)
  plus the raw JSON.

### Fixed

- **Hosted app → local server CORS failure on `/api/projects`** — a rebuild under the running
  adapter-node server left it serving a stale build manifest, so lazily-loaded API routes answered
  500 without CORS headers. Fixed by a clean build → stop → start (never rebuild under the live
  server).

## [0.8.0] - 2026-12-15

### Added

- **Tools tab — the first tool is the SFE composition CLI** — a new rail destination `/tools` lists
  toggleable tools with an honest account of both states. The scanner (`npm run sfe -- <project
folder>`, or `node scripts/sfe.mjs <project>`) maps a project on demand in a few seconds into its
  Surfaces, Core Features and Entities, and writes the map to `.monster/sfe.json` inside the project
  folder — the file stays in context for the Chief, grilling, classification and item chats.
- **SFE auto-assignment when the tool is on** — every work item filed at `/inbox/new?tab=new` (or
  later settled to a target project by the classifier) is automatically attached to a Surface ·
  Core Feature · Entity from the project map; the New form previews the exact assignment as you
  type, and the work page shows it. Project registration, intake and completed runs keep each
  project's map fresh; the Tools tab shows every project's map summary, a **Scan now** button (same
  engine, timed in milliseconds), and the CLI's command line.
- **Grilling covers the SFE when the tool is off** — with the tool disabled, nothing is
  auto-assigned: "Grill it first" asks which Surface, Core Feature and Entity the work touches
  (using the project's map names when one exists), and the New form offers manual SFE fields with
  dataset suggestions from the map. Existing work items keep `null` until assigned; the item's SFE
  rides into its run spec too.

## [0.7.3] - 2026-12-15

### Fixed

- **The right sidebar is full height on every surface** — pixel-scans of the board and Inbox on a
  tall viewport showed the rail column's hairline starting mid-page (below the header/tabs, 223px
  and 313px down) and the document scrolling 91–163px past the fold, while the Chief reference ran
  the line from the app's top edge to the bottom. The page head (and the Inbox's tabs band) now
  live inside the workspace grid as its first rows, so the rail column spans the whole canvas:
  divider from top edge to bottom edge, its toggle beside the header, and the phantom page scroll
  is gone. Verified by a 120-check geometry sweep (30 routes × 4 viewports) plus divider checks on
  all three sidebar surfaces.

## [0.7.2] - 2026-12-15

### Fixed

- **Every page passes the rail audit: no horizontal scroll, no broken shape, at any viewport** —
  a 30-route × 4-viewport sweep (desktop / tall / narrow / phone) found the left rail perfect
  everywhere but three pages dragging the canvas sideways on small windows: the runs ledger and
  other wide tables (1050px of columns), the Inbox's project-scope select (a long path's intrinsic
  width), and the work-types card grid (a 320px floor that cannot fit beside the rail on a phone).
  Wide tables now scroll inside their own box (`.ui-table-scroll` in the shared Table component),
  the scope select keeps a 260px cap, and the card grid falls back to a single column below its
  floor (`min(320px, 100%)`). 120/120 checks green after the fix.

## [0.7.1] - 2026-12-15

### Changed

- **The app sidebar never changes shape**: the 56px icon rail is the full-height sidebar at every
  viewport width. It used to collapse into a horizontal top bar below 860px — that morph is gone;
  a narrow window now gets a narrower canvas beside the same rail (logo top, icons, theme toggle
  at the foot). Only the rail's content may vary — the hover tooltip stays suppressed on
  small/touch screens, where hover does not exist.

## [0.7.0] - 2026-12-15

### Added

- **The homepage is the Work Board** — every ticket in any status except closed, grouped by what
  it asks of you: **Needs you** (a gate, a pick, a blocker, a failed run — the why in ink on each
  card), **In flight** (the live run with its working dot, then the queue's next picks), **Filed**
  (fresh intake the classifier takes from here) and a quiet **Recently done** strip. One scroll
  answers what to pick up, what is running and what needs attention; unread first inside each
  group; the page's head says the day in one breath ("5 items need you", "Running 2 — nothing
  needs you", "The board is clear" — only ever after a load that answered).
- **The board orients, it does not list**: each group shows its head cards and hands the tail to
  the matching Inbox tab ("N more on the Inbox"), so the page stays scannable at any ledger size.
  Cards carry the Inbox's own status chips, unread dots and why-lines; a 3-second poll keeps it
  live off the same enriched board pass the Inbox reads — the two can never disagree.

### Changed

- **The Chief conductor chat moved to `/chief`** (rail icon 2, the tent mark; rail icon 1 is now
  Work). The workbench is intact there — Managed | Direct, sessions, starters, outcome cards —
  and Sessions-page resume/new lands on it. The logo mark now opens the board.
- Empty board state: one bordered breath with the two ways into work (file an item, ask the
  Chief) — never a fake "clear" over a failed load.

### Fixed

- E2E page object files work through the structured intake form again: the Filing-form rework
  moved the form to `/inbox/new?tab=new` (the bare route shows the Backlog) and gave its fields
  wrapping labels, so the old `getByLabel('Title', { exact: true })` selectors matched nothing —
  intake and visual specs pass again; the board, chief and gauntlet captures cover the new
  homepage split.

## [0.6.6] - 2026-12-14

### Fixed

- **Unregistering a project no longer 500s** once it has workbench history: `DELETE /api/projects/:id`
  threw `FOREIGN KEY constraint failed` for any project with a direct session, project event or
  dev-server row (every project that ever ran a workbench session) — the v8 tables reference
  `projects(id)` with foreign keys on and no ON DELETE action. Unregister now flags the row
  (`unregisteredAt`) instead of deleting it: the project id stays stable, its workbench sessions,
  project events and dev-server row keep their parent, and re-registering the same folder re-arms
  the SAME row — the confirm dialog's "re-registering brings them back" now holds for everything,
  not just work items and run history. Also fixes a latent 500 where re-registering the hidden
  demo's folder tripped the path UNIQUE constraint.

## [0.6.5] - 2026-12-10

### Changed

- **List rows flow left-to-right**: descriptions now sit right after their title/chip with a
  normal gap and wrap like prose — the old 3-column grid pinned them into a 200px column at the
  far edge of the card, so a short file name dragged its description across the whole transcript.
  Status chips keep their look; rows with a status keep their hairline.

## [0.6.4] - 2026-12-10

### Fixed

- **`/new` now gives an instantly empty canvas**: the cold replay read the row's whole ledger and
  resurfaced the previous conversation after the session file had been swapped. Cold sessions now
  replay the session FILE itself (full fidelity — also what `/resume` shows), and `/new` writes a
  boundary marker the replay cuts at.

## [0.6.3] - 2026-12-10

### Changed

- **`/` palette Enter executes**: picking a command with Enter runs it at once — `/new` + Enter
  gives the fresh session instantly, no second keystroke. Tab still completes into the composer
  for commands that take arguments.

## [0.6.2] - 2026-12-10

### Added

- **Shared pi session store** (spec 2026-12-10): direct sessions now live in pi's native
  per-project store (`~/.pi/agent/sessions/--<encoded cwd>--/`), so `/resume` in any pi terminal
  in a project folder lists monster.work sessions — and the app lists terminal-created ones
  (`GET /api/projects/<id>/sessions`, labeled app / handoff / terminal). One-time migration moves
  legacy direct-session files on the next server boot; a done item forks its conversation into
  the project store as a named hand-off (schema v10).
- **pi's native slash commands in direct mode**: `/new /resume /fork /rename /model /compact
/thinking /help` work in the workbench chat, mapped onto the SDK calls pi's TUI would make.
  Typing `/` in the composer opens a command palette (↑/↓ pick, Enter completes, Esc dismisses);
  unknown `/word`s fall through to the model, and the project's own `.pi` prompt templates now
  expand in direct mode.
- **One-writer rule**: a pi terminal writing to a session the app knows makes the app reopen
  fresh (with a visible note) instead of silently branching the transcript.

### Changed

- **Board card**: each count sits in a mono chip beside its label instead of pinned to the far
  edge of the card; live errors get a destructive tint, zero rows dim whole.
- **File pills** above the composer use the mono face and lucide icons (file / file-text, play,
  external-link) instead of emoji glyphs.

### Fixed

- **Doubled-origin fetch**: opening a preview doc on the hosted SPA built `origin + origin +
/api/…` ("Failed to parse URL") — `readProjectDoc` prefixed the API origin twice.
- **Chief pill contrast**: the role pill's text is white on ink (light theme) and ink on paper
  (dark theme), stated literally so it cannot regress via variable drift.

## [0.6.1] - 2026-12-10

### Changed

- **Tabs** restyled to the segmented pattern (bits-ui/shadcn): one muted container owns the
  background, the active tab lifts onto the page background with a soft shadow. Applies to the
  Settings, Inbox and New-item tab bars. Status filter chips (the runs ledger's all/running/…)
  keep their pill shape — a filter is a chip, not a tab.

## [0.6.0] - 2026-12-10

### Added

- **Runs ledger, tidied**: every row is one line, always — failure evidence, full reasons, worker
  logs and the receipt artifact moved into a collapsed accordion drawer per run (chevron on the
  run number).
- **Raw session transcript** (`/session/<publicId>`): a run's messages from zeroshot's own
  ledger, rendered as a chat window — worker text and tool calls in order, stream noise skipped.
  Linked from every run's drawer.
- **Reopen modal**: closed the app while a cluster ran? On the next boot the app asks once —
  keep the in-flight sessions running or stop them (per run or all, `zeroshot stop` underneath).

## [0.5.0] - 2026-12-10

### Added

- Settings → **Changelog** tab: every shipped version and what it changed (this page).
- The build's identity is stamped into the app: the Changelog tab shows the exact commit the
  running build was made from, and when it was built.

## [0.4.0] - 2026-12-10

### Changed

- **Folder picker**: Browse… opens the native Windows "Select Folder" dialog — the exact one
  data.monster shows — owned by the browser window so it opens in front, centred, in about half
  a second. A 6.5 KB helper compiled once at build time replaced the PowerShell route, which
  cost ~10 s of cold start per click. This also replaces the in-app folder browser from the
  earlier 0.3.x rounds.

### Fixed

- A picker that was closed externally can no longer trigger a second (ghost) dialog: the
  PowerShell fallback now runs only when the native helper cannot start at all.

## [0.3.0] - 2026-12-10

### Added

- **Runs at once** (Settings → Runtime): cap concurrent runs at 1–4. The default is 1, because
  a run owns the working tree.
- **Idle watchdog**: a run that goes silent for 5 minutes is settled from its own cluster
  ledger (a finished verdict counts, with or without a result file) instead of waiting out the
  full timeout rope.
- **Run logs**: per-run worker log tails (`GET /api/runs/<id>/logs`).
- **Run telemetry**: per-run token and cost spend in the run ledger and recap.
- **Receipt artifact**: a run's zeroshot receipt (zsresult) is surfaced read-only in the recap.
- Work-type timeout ropes raised: Feature 60 min, Bug fix 60 min, Chore 30 min.

### Changed

- Intake accepts a project by name, not only by path.
- Zeroshot clusters spawn with argv-exact arguments (`shell: false`) — paths with spaces and
  quotes survive the trip to the CLI.

### Fixed

- A run that finished verified but could not be settled is classified **pass with warning**
  instead of failed, from the cluster's own verdict.
- Runs that never wrote a result file no longer hang for the whole timeout.

## [0.2.0] - 2026-12-09

### Changed

- **Chat readability round**: assistant prose set in sans at 14 px, the person's messages as a
  full-width right-aligned strip, real heading steps, a unified 44 px list indent with
  continuous numbering across blank lines, and wrapped plain rows. Chat text and content run
  the transcript's full width — the person's call, over the research measure cap.
- The home page's opening message answers first: the ask is named in the first line.

### Added

- The LLM developer-experience bar (`docs/specs/2026-12-09-llm-devex-bar.md`): eight
  dimensions, gate mean ≥ 9/10, with three cited research findings behind it.

## [0.1.0] - 2026-12-03

### Added

- The product: a local-first work manager whose intelligence runs on an embedded pi runtime
  and whose execution runs through the zeroshot CLI.
- **Chat-first home**: the Chief conductor with its ledger tools and action chips, and a
  Managed/Direct mode switch (direct arms a pi coding agent in the project folder).
- **Intake → grill → work-item mailbox**: structured items, per-item chat, steering notes
  applied at the next run.
- **Background processor**: classify → queue → run through zeroshot cluster configs, one
  bundled per work type, gated by the concurrency setting.
- **Approval and delivery gates**, the run ledger with recap, search, presence, and tabbed
  settings with the system check.
- **Work types**: delivery default, auto-run, auto-confirm, and timeout ropes per profile.
- **Hosted SPA** (app.monster.work) pairing back to the local server with a pairing token:
  the full-canvas pairing gate, the six-step install wizard, and the `monster://` launcher
  with autostart at logon.
