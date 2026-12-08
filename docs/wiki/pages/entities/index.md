# Entities

_Concrete named things will be listed here._
- [Monster Work MVP monorepo](./monster-work-mvp-monorepo.md) - New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app on loopback port 5190, home dir `~/.monster.work`). Core loop is intake → zerosho
- [pi in-process runtime (src/lib/server/pi.ts)](./pi-in-process-runtime-src-lib-server-pi-ts.md) - Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `Mode
- [Direct | managed workbench — server modules](./direct-managed-workbench-server-modules.md) - The four modules behind the workbench (spec docs/specs/2026-12-08-direct-managed-work-sessions.md) — direct.ts (named pi sessions per project + project_events ledger), steering.ts (notes applied at the next run), devserver.ts (one dev server per project, pid in DB), access.ts (the direct-mode knob).
- [Midday as the styling reference bar](./midday-as-the-styling-reference-bar.md) - Midday is the named visual bar for the redesign gauntlet (target ≥9/10 against its real pixels). Two registers: the **marketing site** (dark, near-black `#0d0d0
- [app.monster.work](./app-monster-work.md) - The rebuilt app's live host is `app.monster.work`, distinct from the marketing site `monster.work`. Site CTAs should target this app subdomain rather than the m
- [/work-types pages](./work-types-pages.md) - `/work-types` lists all work types; `/work-types/<slug>` controls per-type delivery default, auto-run, auto-confirm, and cluster-config override. Backed by a se
- [/runs ledger](./runs-ledger.md) - Cross-item run overview at `/runs`, a generalization of the existing `recentRuns` join pattern. Covered by an E2E that seeds a run with a timestamped name (uniq
- [monsterlook AInotate look package](./monsterlook-ainotate-look-package.md) - A custom AInotate look plugin living at `E:\plugins.monster\annotate\bin\monsterlook\` that replaces the bold default annotation style with the app's own visual
- [Badge placement convention](./badge-placement-convention.md) - Project convention: step-mark badges pin to top-right corners (`badge: "tr"`), falling back to the planner's least-covering free spot. Strict tr→br→label-edge o
- [RailFold accordion (sidebar rail)](./railfold-accordion-sidebar-rail.md) - THE CHIEF / SHORTCUTS / COMPOSER KEYS sidebar sections are minimized into `RailFold` accordion rows (icon + kicker + chevron); expanding shows the same card con
- [ui/Accordion.svelte](./ui-accordion-svelte.md) - New design-system accordion component with a `.ui-accordion` recipe in app.css, built at the compact card's 12px padding (48px collapsed row height). Replaced a
- [Backlog page (/inbox/new)](./backlog-page-inbox-new.md) - The intake page was restructured into a tabbed Backlog page with three chip tabs: Backlog (compact table of open work: title link, project, profile, status badg
- [Demo project (self-seeding sample data)](./demo-project-self-seeding-sample-data.md) - A built-in **Demo** project ships with the app and is auto-seeded on first boot (schema v9) by the demo seed module. It creates a real git-inited folder under t
