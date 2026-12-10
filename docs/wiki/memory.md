---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-10T14:05:19.694Z.

## Recent Decisions

- [Share pi's native session store between monster.work and terminal clients](decisions/share-pi-s-native-session-store-between-monster-work-and-ter.md) — Decision to stop parking direct sessions in `~/.monster.work/direct-sessions` and instead write them via `SessionManager.create(projectPath)… (2026-12-10)
- [Direct/managed work sessions spec locked in](decisions/direct-managed-work-sessions-spec-locked-in.md) — Spec at `docs/specs/2026-12-08-direct-managed-work-sessions.md` defines direct work sessions with full project folder access (read/edit/bash… (2026-12-10)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.c… (2026-12-10)
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that… (2026-12-10)
- [Update UX is split: toast for the hosted SPA, opt-in update flow for the local server](decisions/update-ux-split-toast-and-opt-in-flow.md) — Two deployment targets, two answers (shipped 2026-12-10, 0.6.0): the hosted SPA toasts a stale page against the server's build commit; the l… (2026-12-10)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-10)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-10)
- [Chat-first homepage: pi conductor with six ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 … (2026-12-10)
- [Dev servers run until explicitly stopped](decisions/dev-servers-run-until-explicitly-stopped.md) — User decision: a dev server started from the preview chip persists across tab close, mode switch, and app-server restart (pid recorded in DB… (2026-12-10)
- [Direct | managed work-session modes with managed as default](decisions/direct-managed-work-session-modes.md) — The main project chat becomes the workbench with a mode switch. **Managed** (default) is the existing conductor plus the workbench tools (ru… (2026-12-10)
- [Direct | managed work sessions: the main chat becomes a two-brain workbench](decisions/direct-managed-work-sessions.md) — **Decision (accepted, 2026-12-08).** One canvas, two brains, a switch — managed boots every time; direct is armed per project and restricted… (2026-12-10)
- [E2E testing strategy: boot real adapter-node server in isolation](decisions/e2e-testing-strategy-boot-real-adapter-node.md) — Adopted the `e2e-testing-patterns` skill as the project's standing E2E method. Tests build the real adapter-node output (`build/index.js`) a… (2026-12-10)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-10)
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app and always open the h… (2026-12-10)
- [In-app folder browser over OS dialog](decisions/in-app-folder-browser-over-os-dialog.md) — SUPERSEDED same day (2026-12-10): an in-app HTML folder browser replaced the 10 s OS dialog for a few hours, then lost to the native FolderP… (2026-12-10)

## Active Rules

- [Run clean end-to-end tests when DOM state looks polluted](rules/run-clean-end-to-end-tests-when-dom-state-looks-polluted.md) — When a live browser test shows inexplicable UI state (e.g., a grep for the app source hits unrelated code like pi's TUI), don't debug the po… (2026-12-10)
- [Restart the local server before live browser verification](rules/restart-the-local-server-before-live-browser-verification.md) — Applies to any release with server-side changes: when testing in the browser, first confirm the local server on 47190 is running the new bui… (2026-12-10)
- [File pills use mono font and lucide icons, not emoji](rules/file-pills-use-mono-font-and-lucide-icons-not-emoji.md) — In PreviewStrip file pills, filenames render with `var(--font-mono)` (a filename reads as code) and icons come from the inline lucide conven… (2026-12-10)
- [One-writer rule for shared session JSONL files](rules/one-writer-rule-for-shared-session-jsonl-files.md) — Session files are append-only JSONL trees; a terminal and an in-process app session appending to the same file concurrently will branch/garb… (2026-12-10)
- [Chips are filters, tabs are navigation](rules/chips-are-filters-tabs-are-navigation.md) — When restyling tab bars, keep `.run-chip` status pills (e.g. runs ledger `all / running / …`) in their pill shape — a status filter is a chi… (2026-12-10)
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed res… (2026-12-10)
- [Avoid time-sensitive claims in skills](rules/avoid-time-sensitive-claims-in-skills.md) — When writing skills, reference *files/contracts* to check for (e.g. `updates.ts`, `/api/update/*`) instead of stating current status ("the u… (2026-12-10)
- [One update toast per version, dismiss remembered](rules/one-update-toast-per-version-dismiss-remembered.md) — Adopted from data.monster's pattern: a 'What's new' toast is shown once per version; once dismissed it stays quiet until a newer commit ship… (2026-12-10)
- [This frontend has no icon or ui-barrel imports](rules/this-frontend-has-no-icon-or-ui-barrel-imports.md) — When adding components to monster.work, do not import `lucide` icons or a `$lib/ui` barrel — neither exists. Icons are **inline SVG** writte… (2026-12-10)
- [Default picker folder resolution order](rules/default-picker-folder-resolution-order.md) — `defaultPickerDir()` resolves the initial folder as: `$MONSTER_WORKSPACE_ROOT` if set → `E:\data.monster` if that folder exists → user home … (2026-12-10)
- [Give progress feedback for any blocking native dialog launch](rules/progress-feedback-for-blocking-dialogs.md) — Whenever a UI action hands off to a blocking OS-native dialog (folder picker, file picker, print), immediately switch the trigger to a busy … (2026-12-10)
- [Before optimizing wall-clock time, verify how much of it is dead waiting](rules/measure-wall-clock-before-optimizing.md) — Runs that "take an hour" may have finished their work in minutes. Always compare the run's wall clock against the cluster ledger's first/las… (2026-12-10)
- [Gate every new run-spawn path on the shared run-limits predicate](rules/gate-every-run-spawn-path-on-run-limits.md) — When adding anything that can start a run (route, cron, queue worker, script), call the shared `run-limits` check rather than inventing loca… (2026-12-10)
- [Tag a restore point before risky restyle rounds](rules/tag-a-restore-point-before-risky-restyle-rounds.md) — For risky UI/CSS rounds: commit pending dirty work, push a tag like `restore/<round-name>` to GitHub, then branch (e.g. `chat-readability`) … (2026-12-09)
- [Smoke-test chat rendering with a real conversation, not the fake seam](rules/smoke-test-chat-rendering-real-conversation.md) — Visual verification of conductor/chat UI can't use `MONSTER_FAKE_CHAT` (it seeds work-type process chat, not the home conductor) and the hom… (2026-12-09)
- [Never write CSS via heredoc — use the edit tool](rules/never-write-css-via-heredoc-use-the-edit-tool.md) — In this project, heredoc-based shell writes of CSS blocks silently vanish or fail on nesting (large bodies never land, nested probes trip). … (2026-12-09)
- [Dashboard rail rows must mirror .home-top geometry](rules/dashboard-rail-rows-must-mirror-home-top-geometry.md) — In the dashboard, secondary rows (close/open toggle buttons, board card) must always align with the primary row they sit beside (Managed/Dir… (2026-12-08)
- [All icons must use official Lucide data](rules/all-icons-must-use-official-lucide-data.md) — As of the 2025 icon sweep (commit 22146fc), every icon in monster.work is exact official Lucide path data — inline SVGs were replaced agains… (2026-12-08)
- [Gauntlet fidelity bar: ≥90% per surface, no zero-score law](rules/gauntlet-fidelity-bar-90-no-zero-score-law.md) — When running the Gestalt gauntlet on GUI redesigns, the completion criterion is every captured surface at or above 90% fidelity and no singl… (2026-12-08)
- [Design-consistency rule: reuse patterns across pages, not per-page styles](rules/design-consistency-reuse-patterns-across-pages.md) — Repeated user directive: the same patterns, components, spacing rhythm (24px header rhythm), tabs, and elements must appear on every page an… (2026-12-08)
- [One shared Tabs recipe drives every surface](rules/one-shared-tabs-recipe-drives-every-surface.md) — The shared `Tabs` recipe is unified to the runs-ledger chip style (32px bordered pills, ink-active). Inbox tabs, Settings tabs, and Runs chi… (2026-12-08)
- [Honesty rules for steering and process kills](rules/honesty-rules-for-steering-and-process-kills.md) — Steering during a live managed run must always say "applies at the next run" — never "sent to the running agents". Only pids recorded in the… (2026-12-08)
- [App layout rules: shared page grid, content-sized intake, regrouped Rail](rules/app-layout-rules-shared-page-grid-content-sized.md) — All pages must sit on the shared page grid — the settings island was found centered ~310px off it and was re-anchored. The intake Spec texta… (2026-12-06)
- [Kill only the exact PID during e2e restarts](rules/kill-only-the-exact-pid-during-e2e-restarts.md) — When restarting the dev/e2e server, kill only this run's exact PID (house rule) rather than pkill by name — avoids nuking unrelated processe… (2026-12-06)
- [Never annotate an already-annotated image](rules/never-annotate-an-already-annotated-image.md) — When a user pastes a rendered PNG that already bears marks, treat it as a *reference* for style fixes and re-render from clean sources. Runn… (2026-12-06)

## Preferences & Conventions

- [User wants the exact native OS folder dialog, matching data.monster](preferences/user-wants-exact-native-os-folder-dialog.md) — The user strongly rejects look-alike or custom pickers (an in-app browser, a PowerShell dialog with custom text). They want exactly the same… (2026-12-10)
- [LLM referred to as "Chief"](preferences/llm-referred-to-as-chief.md) — All user-facing chat naming for the LLM should read "Chief" — role pills, busy states, aria labels, footers. Role pill for the user is "YOU"… (2026-12-08)
- [Specs for handoff must be explicit enough for a weaker model](preferences/specs-for-handoff-explicit-enough.md) — The user sometimes asks for a spec only, with no code changes, written so a less capable LLM can carry it out. Such a spec should include: (2026-12-08)
- [No local frontend; web UI served via app.monster.work](preferences/no-local-frontend-web-ui-served-via-app-monster.md) — User explicitly does not want any frontend running on the local machine. When the app isn't running locally, app.monster.work should offer a… (2026-12-08)
- [Annotation house style: monsterlook + bright 4-color palette](preferences/annotation-house-style-monsterlook-bright-4-color.md) — For any annotated screenshots produced via the annotate plugin / AInotate (skill `annotate`, `/annotate` command): (2026-12-06)
- [Call them work types, not archetypes](preferences/call-them-work-types-not-archetypes.md) — User explicitly renamed the chief-inspired feature: never call the per-type controls 'archetypes' — the term is 'work types' (`/work-types`)… (2026-12-05)
- [All testing uses the e2e-testing-patterns skill (Playwright)](preferences/all-testing-uses-the-e2e-testing-patterns-skill.md) — All monster.work testing follows the **e2e-testing-patterns skill** (`E:\skills.te9.dev\e2e-testing-patterns\SKILL.md`, with `references/det… (2026-12-04)
- [Rename site CTA to "Launch the app" pointing at app.monster.work](preferences/rename-site-cta-to-launch-the-app.md) — The user wants the monster.work launch CTA relabeled to **"Launch the app"** and to open `https://app.monster.work`. Also remove the "contin… (2026-12-04)
- [Gauntlet acceptance: ≥9/10 with light mode default](preferences/gauntlet-acceptance-9-10-with-light-mode-default.md) — User sets gauntlet-loop completion bars explicitly (this redesign: done only at ≥9/10 against Midday reference screenshots). App must includ… (2026-12-04)
- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [Cold replay reads the session file, not the ledger](learnings/cold-replay-reads-the-session-file-not-the-ledger.md) — Since 0.6.4, cold-session canvas replay reads the session file itself (full fidelity, so `/resume` shows real transcripts), and `/new` write… (2026-12-10)
- [Local server on 47190 is the brain; hosted SPA is a thin client](learnings/local-server-on-47190-is-the-brain-hosted-spa-is-a-thin-clie.md) — The hosted SPA only renders; all command execution (`/new`, etc.) happens on the local server on port 47190. After building/deploying a new … (2026-12-10)
- [Canvas replay reads the ledger, not the session file](learnings/canvas-replay-reads-the-ledger-not-the-session-file.md) — When a session is re-pointed (e.g. via `/new`), the direct-mode canvas replay falls back to the `project_events` ledger, which still contain… (2026-12-10)
- [Boot-time schema migrations move direct sessions into pi's native store](learnings/boot-time-schema-migrations-move-direct-sessions-into-pi-s-n.md) — On server start, if a pending schema migration exists it fires automatically. The schema 10 migration on boot moved 2 direct session files i… (2026-12-10)
- [Command palette is direct-mode only by design](learnings/command-palette-is-direct-mode-only-by-design.md) — The `/` composer palette exists only in direct mode; the managed conductor has no server-side command table, so exposing the palette there w… (2026-12-10)
- [rawText already applies apiUrl — never pre-wrap paths](learnings/rawtext-already-applies-apiurl-never-pre-wrap-paths.md) — `rawText(apiUrl(...))` double-prefixes the origin, producing `origin + origin + /api/...` on hosted builds. This broke `readProjectDoc` prev… (2026-12-10)
- [Handoff/fork-on-done is idempotent and never fails approval](learnings/handoff-fork-on-done-is-idempotent-and-never-fails-approval.md) — Fork-on-done at the three done-paths (approve gate, leave-local in setDeliveryLevel, leave-local in finishRun) writes `work_items.handoffSes… (2026-12-10)
- [Migration uses SessionManager.forkFrom, not dir-copying](learnings/migration-uses-sessionmanager-forkfrom-not-dir-copying.md) — The legacy direct-session migration forks via pi's public `SessionManager.forkFrom` API rather than copying files into the unexported defaul… (2026-12-10)
- [One-writer detection for pi native session files](learnings/one-writer-detection-for-pi-native-session-files.md) — Direct sessions now live in pi's native `~/.pi/agent/sessions/--<encoded project>--/` store, shared with any pi terminal. When a terminal wr… (2026-12-10)
- [Batched edits can silently fail — re-verify applied state](learnings/batched-edits-can-silently-fail-re-verify-applied-state.md) — During test writing, a batched edit to the labels test silently failed: the file kept old dirs even though the tool reported the batch appli… (2026-12-10)
- [pi SDK session discovery + command surface (what /resume reads, SDK equivalents of TUI commands)](learnings/pi-sdk-session-discovery-command-surface-what-resume-reads-s.md) — Researched in pi 1.8.0 (`dist/core/session-manager.{js,d.ts}`, `dist/modes/interactive/interactive-mode.js`) while speccing the shared sessi… (2026-12-10)
- [pi /resume discovery is just SessionManager.list(cwd)](learnings/pi-resume-discovery-is-just-sessionmanager-list-cwd.md) — The `/resume` picker reads `SessionManager.list(cwd)`, which scans `~/.pi/agent/sessions/--<encoded-cwd>--/`. Any JSONL whose header carries… (2026-12-10)
- [Tabs are URL-driven with proper ARIA](learnings/tabs-are-url-driven-with-proper-aria.md) — The app's Tabs component already implements `role="tablist"`/`role="tab"`, `aria-selected`, ring focus, and URL-driven `?tab=` value-based n… (2026-12-10)
- [Tab styling lives in app.css, no overrides](learnings/tab-styling-lives-in-app-css-no-overrides.md) — The shared Tabs recipe is defined directly in `app.css` with no theme overrides to dodge, so restyling all tab bars is a single-file change.… (2026-12-10)
- [Local server dies with its shell](learnings/local-server-dies-with-its-shell.md) — The local dev/prod server on `127.0.0.1:47190` gets killed when its parent shell exits, causing `ERR_CONNECTION_REFUSED` failures that surfa… (2026-12-10)
- [API origin is baked into SPA chunks, not the entry](learnings/api-origin-is-baked-into-spa-chunks-not-the-entry.md) — To verify which API base the deployed SPA uses, grep the built chunks (e.g. `nodes/0` and the api chunk), not the entry HTML. The apex site … (2026-12-10)
- [Engine runs cap at 20 minutes](learnings/engine-runs-cap-at-20-minutes.md) — Real dogfood run building a 5-page marketing site hit the engine's 20-minute cap (`timed out after 20 min`) with the site ~90% built on disk… (2026-12-10)
- [CORS preflight must whitelist DELETE for unlink](learnings/cors-preflight-must-whitelist-delete-for-unlink.md) — The hosted SPA calls the local API cross-origin, so non-simple methods (DELETE) trigger a preflight. The CORS layer only allowed GET/POST/PU… (2026-12-10)
- [ADR-0022 parked the protocol handler, now un-parked](learnings/adr-0022-parked-the-protocol-handler-now-un-parked.md) — ADR-0022 previously parked the custom protocol handler decision; it was un-parked to record the `monster://` launcher approach. Check ADR-00… (2026-12-10)
- [AgentSession hides its session manager](learnings/agentsession-hides-its-session-manager.md) — `AgentSession` does not expose its session manager, so code that needs to record files must obtain it from the factory at creation time and … (2026-12-10)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-04)

## Global Patterns

- [session-store.ts — shared session reader](pages/concepts/session-store-ts-shared-session-reader.md) — Planned small module wrapping `SessionManager.list(projectPath)` returning `SessionInfo[]` (id, name, timestamps, messageCount, firstMessage… (2026-12-10)
- [Gestalt Gauntlet Loop](pages/concepts/gestalt-gauntlet-loop.md) — A scoring loop where N surfaces (16 in the first run: home both modes, inbox, 3 backlog tabs, work item, projects, 7 settings tabs, runs) ge… (2026-12-08)
- [Grill this idea flow](pages/concepts/grill-this-idea-flow.md) — On the Ideate tab, a rough idea can be 'grilled' — pi asks the questions whose answers change the work. Short answers plus the idea are move… (2026-12-08)
- [Agent ecosystem map: skills vs plugins vs sub-agents](pages/concepts/agent-ecosystem-map.md) — Four layers: **agentskills.io** is the open spec for a *skill* (folder with `SKILL.md` + YAML frontmatter, progressive disclosure). **agent-… (2026-12-06)
- [Global spacing system via .page flex rhythm](pages/concepts/global-spacing-system-via-page-flex-rhythm.md) — `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages … (2026-12-05)
- [Registry as read-scope (disconnect hides, never deletes)](pages/concepts/registry-read-scope-hides-never-deletes.md) — The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project s… (2026-12-05)
- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus t… (2026-12-04)

<!-- wiki-memory:end -->
