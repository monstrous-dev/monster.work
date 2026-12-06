# Entities

_Concrete named things will be listed here._
- [Monster Work MVP monorepo](./monster-work-mvp-monorepo.md) - New project structure: `site/` (Doorway marketing site), `app/` (SvelteKit app on loopback port 5190, home dir `~/.monster.work`). Core loop is intake → zerosho
- [pi in-process runtime (src/lib/server/pi.ts)](./pi-in-process-runtime-src-lib-server-pi-ts.md) - Follows the Jantje pattern doc: `createAgentSession`, app-owned `agentDir` at `~/.monster.work/pi-agent` (auth/models/settings copied from `~/.pi/agent`), `Mode
- [Midday as the styling reference bar](./midday-as-the-styling-reference-bar.md) - Midday is the named visual bar for the redesign gauntlet (target ≥9/10 against its real pixels). Two registers: the **marketing site** (dark, near-black `#0d0d0
- [app.monster.work](./app-monster-work.md) - The rebuilt app's live host is `app.monster.work`, distinct from the marketing site `monster.work`. Site CTAs should target this app subdomain rather than the m
- [/work-types pages](./work-types-pages.md) - `/work-types` lists all work types; `/work-types/<slug>` controls per-type delivery default, auto-run, auto-confirm, and cluster-config override. Backed by a se
- [/runs ledger](./runs-ledger.md) - Cross-item run overview at `/runs`, a generalization of the existing `recentRuns` join pattern. Covered by an E2E that seeds a run with a timestamped name (uniq
- [monsterlook AInotate look package](./monsterlook-ainotate-look-package.md) - A custom AInotate look plugin living at `E:\plugins.monster\annotate\bin\monsterlook\` that replaces the bold default annotation style with the app's own visual
- [Badge placement convention](./badge-placement-convention.md) - Project convention: step-mark badges pin to top-right corners (`badge: "tr"`), falling back to the planner's least-covering free spot. Strict tr→br→label-edge o
