---
okf_version: "0.2"
---

<!-- wiki-memory:start -->
# Memory — the live contract

Auto-generated digest of the most recent conventions, decisions, rules and
development patterns, plus architecture and global patterns — newest first.
The actual files live in the wiki subfolders; follow the links (clickable in /wiki).
Regenerated on every wiki write and on wiki_mark_synced. Generated 2026-12-05T13:13:05.751Z.

## Recent Decisions

- [Chief sessions + project registry (blank-start conductor, pi files as truth, register-before-work)](decisions/chief-sessions-project-registry-blank-start-conductor-pi-fil.md) — **Decision (accepted, 2026-12-05).** Three connected changes to the conductor surface: (2026-12-05)
- [Adopt Midday design language, ported to Svelte (patterns only)](decisions/adopt-midday-design-language-ported-to-svelte.md) — Full visual replacement of the warm ivory/clay editorial palette with Midday's monochrome zinc language: primary `#18181b`, muted/border `#e… (2026-12-04)
- [Archetype profiles ship as standalone zeroshot cluster configs](decisions/archetype-profiles-standalone-zeroshot-configs.md) — app/src/lib/server/profiles/{bugfix,feature,chore}.json are copies of zeroshot 7.0.1's base templates (single-worker / worker-validator / de… (2026-12-04)
- [UI offers only engine-wired delivery levels (pr/ship stay stubbed out of the picker)](decisions/ui-offers-only-wired-delivery-levels.md) — **Decision (UX honesty pass, 2026-12-04 — accepted).** The delivery picker and gate copy may never promise what the engine cannot do. `deliv… (2026-12-04)
- [E2E testing strategy: boot real adapter-node server in isolation](decisions/e2e-testing-strategy-boot-real-adapter-node.md) — Adopted the `e2e-testing-patterns` skill as the project's standing E2E method. Tests build the real adapter-node output (`build/index.js`) a… (2026-12-04)
- [Launch-from-web via monster:// protocol handler](decisions/launch-from-web-via-monster-protocol-handler.md) — The monster:// URL protocol (one-time `npm run install-launcher`) lets the Doorway's Launch button start the local app — or, as `monster://l… (2026-12-04)
- [Pairing gate replaces window.prompt — the hosted SPA renders no ledger until its server accepts it](decisions/pairing-gate-replaces-window-prompt.md) — **Decision (gauntlet r4, J5 — accepted).** The hosted SPA (adapter-static) no longer prompts for the pairing token with `window.prompt` insi… (2026-12-04)
- [System-check endpoint GET /api/capabilities](decisions/system-check-endpoint-get-api-capabilities.md) — The local server answers GET /api/capabilities with ten timeboxed pass/fail probes — node, platform, git, zeroshot CLI, pi credentials, pi C… (2026-12-04)
- [Chat-first homepage: pi conductor with six ledger tools and action chips](decisions/chat-first-homepage-pi-conductor-action-chips.md) — Built 2026-12-03: the monster.work homepage (`/`) is now a **chat-first conductor** — a persistent pi session embedded in-process (ADR-0020 … (2026-12-04)
- [In-process pi embed (Jantje pattern) for backend intelligence](decisions/in-process-pi-embed-jantje-pattern.md) — ADR-0020 — Per user directive, the backend embeds pi in-process rather than as an external service, following the Jantje pattern from E:\.de… (2026-12-04)
- [Chief parity is the bar for monster.work; 'thin manager' reinterpreted](decisions/chief-parity-is-the-bar-for-monster-work.md) — ADR-0018 planned a full product port from chief to monster.work, but the Q5 'thin manager' phrasing was misread as license to drop core feat… (2026-12-03)
- [Zeroshot-native thin manager for monster.work webapp](decisions/zeroshot-native-thin-manager-for-monster-work.md) — ADR-0021 — Recommended (a): the webapp keeps intake → work item → linked zeroshot run id and launches runs via named zeroshot profiles; feed… (2026-12-03)
- [monster.work app core: zeroshot execution + in-process pi runtime, fresh start](decisions/monster-work-app-core-zeroshot-execution.md) — ADR-0019 — Refined during the grill-docs session (2026-12-03): the `app/` rebuild is a **fresh app with no history** — no migration of `~/.c… (2026-12-03)
- [Monorepo hosts monster.work as the product home (site/ + app/)](decisions/monorepo-monster-work-site-app.md) — The monorepo splits into `site/` (Doorway) and `app/` — a complete rebuild of chief, renamed **monster.work**, per the user's stack preferen… (2026-12-03)
- [Planned Railway wiring: Doorway at apex, App at app.monster.work](decisions/planned-railway-wiring-doorway-at-apex.md) — Domain plan: `monster.work` apex → Doorway (site service), `app.monster.work` → App service. Note the App surface will deploy as a page that… (2026-12-03)

## Active Rules

- [Verify PID before killing/restarting servers](rules/verify-pid-before-killing-restarting-servers.md) — When restarting a dev server, first verify the PID of the process actually holding the port — an unverified kill can miss a stale instance f… (2026-12-05)
- [CTA links are plain hrefs, not monster:// handlers](rules/cta-links-are-plain-hrefs-not-monster-handlers.md) — The 'Launch the app' button is a plain link to app.monster.work (carrying the pairing handoff). Do not reintroduce a monster:// custom-proto… (2026-12-05)
- [Format only touched files, not the repo](rules/format-only-touched-files-not-the-repo.md) — When running the gate, apply prettier/eslint fixes only to files modified in the current turn. The repo has ~25 pre-existing prettier-drift … (2026-12-04)
- [Browser-integration tests need spawn-aware timeouts](rules/browser-integration-tests-spawn-aware-timeouts.md) — Vitest's 5s default is too tight for tests that spawn real processes. `probeVersion` was flaky because it did four real spawns; giving it a … (2026-12-04)
- [Node adapter last](rules/node-adapter-last.md) — When running multiple adapter builds, always run the **node adapter build last**, then restart the local server by PID only, so the served `… (2026-12-04)
- [Design-loop briefs carry pixel targets, and the builder proves them with a DOM measurement](rules/design-loop-briefs-pixel-targets-and-proof.md) — When briefing a builder in a design gauntlet, every spacing/hierarchy fix carries **measured numbers** (before → target), not adjectives. (2026-12-04)
- [Perception audits need a different loop than visual-language audits](rules/perception-audits-differ-from-visual-language.md) — A visual-language loop (e.g., judging against Midday tokens) makes the *tokens* right but cannot see *perception* problems — grouping, focus… (2026-12-04)
- [Vision via the dedicated vision agent; verify after worker stream death](rules/vision-via-the-dedicated-vision-agent-verify.md) — For vision/pixel-judging needs, use the vision agent at `C:\Users\PTW\.pi\agent\agents\vision-agent.md` (its model `zai/glm-5.3-flash` saw a… (2026-12-04)
- [Repeat nginx security headers in every location that sets add_header](rules/repeat-nginx-security-headers-in-every-location.md) — nginx inherits the server block's `add_header` directives into a location **only when that location declares no `add_header` of its own**. A… (2026-12-03)
- [Never rebuild under a live adapter-node server — stop, build, start](rules/never-rebuild-under-live-adapter-node-server.md) — SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed res… (2026-12-03)
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](rules/shared-zod-issue-formatter-describezodissues.md) — 400 error strings from zod safeParse failures must come from describeZodIssues in $lib/server/validation — never a local copy of the formatt… (2026-12-03)
- [Never import types from transitive deps; use SDK re-exports](rules/never-import-types-from-transitive-deps.md) — `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct de… (2026-12-03)
- [Railway app service serves static SPA only, never the API](rules/railway-app-service-serves-static-spa-only.md) — The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g… (2026-12-03)
- [Stop endpoint required to kill runaway pi turns](rules/stop-endpoint-required-to-kill-runaway-pi-turns.md) — When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway… (2026-12-03)

## Preferences & Conventions

- [All testing uses the e2e-testing-patterns skill (Playwright)](preferences/all-testing-uses-the-e2e-testing-patterns-skill.md) — All monster.work testing follows the **e2e-testing-patterns skill** (`E:\skills.te9.dev\e2e-testing-patterns\SKILL.md`, with `references/det… (2026-12-04)
- [Rename site CTA to "Launch the app" pointing at app.monster.work](preferences/rename-site-cta-to-launch-the-app.md) — The user wants the monster.work launch CTA relabeled to **"Launch the app"** and to open `https://app.monster.work`. Also remove the "contin… (2026-12-04)
- [Gauntlet acceptance: ≥9/10 with light mode default](preferences/gauntlet-acceptance-9-10-with-light-mode-default.md) — User sets gauntlet-loop completion bars explicitly (this redesign: done only at ≥9/10 against Midday reference screenshots). App must includ… (2026-12-04)
- [Stack preferences live at E:\stack-preferences-smb.md](preferences/stack-preferences-live-at-e-stack-preferences-smb.md) — The user maintains canonical stack preferences in `E:\stack-preferences-smb.md`, to be applied "where applicable" to any rebuild. Key deltas… (2026-12-03)

## Recent Learnings — development patterns

- [Cancel-rule can swallow real gate failures](learnings/cancel-rule-can-swallow-real-gate-failures.md) — A 'cancel rule' that suppresses failures indiscriminately hid real test failures during the gate run. Fix: distinguish by exit code so genui… (2026-12-05)
- [Composer scrollbar root cause: bare-textarea overflow-y auto](learnings/composer-scrollbar-root-cause-bare-textarea-overflow-y-auto.md) — The empty message composer showed a scrollbar because the raw textarea's `overflow-y: auto` marks it scroll-ready even with no overflow — th… (2026-12-05)
- [Windows path separator mismatch breaks registry scoping](learnings/windows-path-separator-mismatch-breaks-registry-scoping.md) — `path.resolve` in the registry stores project paths with backslashes on Windows, while item targets and test fixtures use forward slashes. S… (2026-12-05)
- [Stale SSR servers replay old builds](learnings/stale-ssr-servers-replay-old-builds.md) — A leftover dev server from an earlier aborted run keeps serving its old build/SSR, making fresh fixes appear missing. Before visual verifica… (2026-12-05)
- [npm ci fails if lockfile changes aren't committed](learnings/npm-ci-fails-if-lockfile-changes-aren-t-committed.md) — Adding a dependency (e.g. `@playwright/test`) with npm locally updates `package-lock.json`; if that lockfile change isn't committed, Docker'… (2026-12-05)
- [Railway rootDirectory precedence: ServiceInstance overrides trigger](learnings/railway-rootdirectory-precedence-serviceinstance-overrides-t.md) — When Railway GitHub triggers failed to build a monorepo, the `rootDirectory` set on the trigger didn't take effect because the **ServiceInst… (2026-12-05)
- [Railway services were CLI-deployed, not GitHub-connected](learnings/railway-services-were-cli-deployed-not-github-connected.md) — The Railway services were deployed via CLI (`railway up`) rather than connected to the GitHub repo, so pushes to GitHub never triggered depl… (2026-12-05)
- [Stale deploys on live site can mislead design requests](learnings/stale-deploys-on-live-site-can-mislead-design-requests.md) — A user screenshot showed the old two-button CTA page ('Open in browser' + 'Launch the app') while the code already had a single button — the… (2026-12-05)
- [Item detail enriches against the whole board](learnings/item-detail-enriches-against-the-whole-board.md) — `getWorkItemDetail` in `app/src/lib/server/workitems.ts` must enrich the item against the whole live board (`enrichBoard(readItems(database)… (2026-12-04)
- [E2E delivery gate runs real git](learnings/e2e-delivery-gate-runs-real-git.md) — e2e/workflow.spec.ts tests the delivery gate against the engine's actual git: a scratch repo with a bare upstream, asserting the commit land… (2026-12-04)
- [Pre-existing lint/format debt in repo](learnings/pre-existing-lint-format-debt-in-repo.md) — The repo carries roughly 25 files with prettier drift and 6 legacy eslint errors predating current sessions, concentrated in files like mark… (2026-12-04)
- [Seeding the delivery gate in E2E: run done + item review, bare-remote scratch repos, feed prose cleaning](learnings/seeding-the-delivery-gate-in-e2e.md) — Three facts from driving the full workflow in E2E (`app/e2e/workflow.spec.ts`, 2026-12-04): (2026-12-04)
- [Machine-only push output yields empty feed text](learnings/machine-only-push-output-yields-empty-feed-text.md) — When a push's output is entirely machine text (paths + hashes), the prose cleaner strips it and the feed row falls back to the generic "A no… (2026-12-04)
- [Developer-journey UX lens for workflow tests](learnings/developer-journey-ux-lens-for-workflow-tests.md) — Tests are now expected to cover not just correctness of workflow execution but the developer experience: shipping features, fixing bugs, und… (2026-12-04)
- [Prettier must exclude the runtime e2e ledger](learnings/prettier-must-exclude-the-runtime-e2e-ledger.md) — Prettier's repo-wide scan choked on `e2e/.ledger` (the throwaway runtime ledger directory created by the E2E server boot). It needs an expli… (2026-12-04)
- [Inbox board defaults to the Urgent tab — deep-link ?tab=open for filed items](learnings/inbox-board-defaults-to-the-urgent-tab.md) — The Inbox board (`/inbox`) defaults to the **Urgent** tab, which is usually empty — filed items sit under `?tab=open`. The active tab is a U… (2026-12-04)
- [Loopback requests without Origin bypass the API gate](learnings/loopback-requests-without-origin-bypass-api-gate.md) — Requests from loopback with no `Origin` header pass the auth gate (that's how `curl` reads `/api/settings`). The launcher exploits this by f… (2026-12-04)
- [SvelteKit SPA boot gotchas: replaceState throws during first mount and the router blurs focus on every commit](learnings/sveltekit-spa-boot-gotchas-replacestate.md) — Found in monster.work while wiring the one-click pairing handoff (gauntlet r5, `app/src/routes/+layout.svelte`, `app/src/lib/client/pair.ts`… (2026-12-04)
- [Railway deploys must be manually re-run after local builds land](learnings/railway-deploys-manual-rerun-after-local-builds.md) — app.monster.work was serving a pre-restyle build because the Railway deploy was never re-run after the Midday restyle — committing does not … (2026-12-04)
- [Static build overwrites app/build used by local node server](learnings/static-build-overwrites-app-build-local-server.md) — Running the static build writes to `app/build/` — the same directory the local node server (`node.exe scripts/start.mjs`) serves from. Build… (2026-12-04)

## Architecture

- [File tree](architecture/file-tree.md) — Complete project file listing with per-file descriptions. (2026-12-04)

## Global Patterns

- [Global spacing system via .page flex rhythm](pages/concepts/global-spacing-system-via-page-flex-rhythm.md) — `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages … (2026-12-05)
- [Registry as read-scope (disconnect hides, never deletes)](pages/concepts/registry-as-read-scope-disconnect-hides-never-deletes.md) — The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project s… (2026-12-05)
- [The dev's five jobs-to-be-done (J1–J5)](pages/concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus t… (2026-12-04)

<!-- wiki-memory:end -->
