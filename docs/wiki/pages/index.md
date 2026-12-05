# Pages

Knowledge graph: concepts, entities, and artifacts that make up this project.

- [Concepts](./concepts/) — Abstract ideas, definitions, and categories
- [Entities](./entities/) — Concrete named things, systems, tools, and records
- [Artifacts](./artifacts/) — Documents, diagrams, code files, and deliverables
- [Chief online surface handoff spec (option A)](./artifacts/chief-online-surface-handoff-spec-option-a.md) — Approved handoff spec for chief's two-surface architecture: static marketing homepage + hosted static SPA (`app.<domain>`) that serves chief's UI and calls the
- [Monster Work MVP monorepo](./entities/monster-work-mvp-monorepo.md) — New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app on loopback port 5190, home dir `~/.monster.work`). Core loop is intake → zerosho
- [pi in-process runtime (src/lib/server/pi.ts)](./entities/pi-in-process-runtime-src-lib-server-pi-ts.md) — Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `Mode
- [Zeroshot run launcher (src/lib/server/zeroshot.ts)](./entities/zeroshot-run-launcher-src-lib-server-zeroshot-ts.md) — The zeroshot execution core — buildZeroshotArgs (file-based input, --no-isolation, pi provider, receipt, profile precedence), writeBundledProfile, profileConfigArg, live-run registry with kill-by-recorded-pid, and the receipt parser bridging runs to the ledger.
- [Zeroshot profile configs (src/lib/server/profiles/)](./entities/zeroshot-profile-configs-src-lib-server-profiles.md) — Three standalone zeroshot cluster configs bundled with the app — bugfix (debug-workflow), feature (worker-validator), chore (single-worker) — copies of zeroshot 7.0.1's base templates with task_type defaulted, so --config works without zeroshot's conductor.
- [monster.work Railway deployment](./artifacts/monster-work-railway-deployment.md) — Project 430e0d67 on Railway with two services: `site` (https://monster.work — doorway) and `app` (https://app.monster.work — app SPA). Both multi-stage Docker b
- [GalaxyBrain-style landing page content](./artifacts/galaxybrain-style-landing-page-content.md) — Website landing page expanded with: "What happens when you launch" walkthrough, how-it-works with mono examples, three copyable real-use-case intakes, a "For AI
- [monster.work chat-first homepage](./artifacts/monster-work-chat-first-homepage.md) — The monster.work homepage was redesigned as a chat UI purpose-built for the pi features and zero-shot capabilities, targeting developer/knowledge-worker workflo
- [Midday as the styling reference bar](./entities/midday-as-the-styling-reference-bar.md) — Midday is the named visual bar for the redesign gauntlet (target ≥9/10 against its real pixels). Two registers: the **marketing site** (dark, near-black `#0d0d0
- [The dev's five jobs-to-be-done (J1–J5)](./concepts/the-dev-s-five-jobs-to-be-done-j1-j5.md) — The conductor app's UX bar is defined as five concrete dev jobs derived from the codebase's own surface (five surfaces, light + dark, plus the hosted SPA's unpa
- [app.monster.work](./entities/app-monster-work.md) — The rebuilt app's live host is `app.monster.work`, distinct from the marketing site `monster.work`. Site CTAs should target this app subdomain rather than the m
- [E2E test suite (app/e2e)](./artifacts/e2e-test-suite-app-e2e.md) — Playwright/Chromium suite, 8 tests in ~8s, covering: gate seam (healthz public, loopback passes gate, 401 without token, 403 foreign origin, full token pairing
- [Registry as read-scope (disconnect hides, never deletes)](./concepts/registry-as-read-scope-disconnect-hides-never-deletes.md) — The project registry is the read-scope for ALL mailbox data: every read path (inbox tabs, counts, feed, rail board, Chief's tools, project select) only surfaces
- [Cross-platform OS folder picker](./artifacts/cross-platform-os-folder-picker.md) — A `Browse…` button next to the Folder input opens the OS folder explorer on the user's machine: Windows `FolderBrowserDialog`, macOS `choose folder`, Linux `zen
- [Global spacing system via .page flex rhythm](./concepts/global-spacing-system-via-page-flex-rhythm.md) — `.page` is now a single flex container with `gap: 24px` from `--sp-6`; per-page margins that fought the rhythm were removed. Existing pages normalize automatica
