# Changelog

What monster.work shipped, newest first. Versions follow semver: Major (breaking changes),
Minor (new features), Patch (fixes). Every release groups its notes under
Added / Changed / Fixed.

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
