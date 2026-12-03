# Rules

- [Stop endpoint required to kill runaway pi turns](./stop-endpoint-required-to-kill-runaway-pi-turns.md) - When integrating long-running agent turns, always expose an explicit stop/kill endpoint — it is the only reliable way to terminate a runaway turn. Evidence: pha
- [Shared zod-issue formatter: import describeZodIssues from $lib/server/validation, never re-implement](./shared-zod-issue-formatter-describezodissues.md) - Rule
- [Railway app service serves static SPA only, never the API](./railway-app-service-serves-static-spa-only.md) - The Host-header gate in the API server intentionally 421s any non-loopback Host (fail-closed local server). Therefore any public deploy (e.g. Railway `app` serv
- [Never import types from transitive deps; use SDK re-exports](./never-import-types-from-transitive-deps.md) - `@earendil-works/pi-ai` is only hoisted transitively, so importing `JsonValue` from it is fragile. Prefer types re-exported by the direct dependency (`pi-coding
- [Never rebuild under a live adapter-node server — stop, build, start](./never-rebuild-under-live-adapter-node-server.md) - SvelteKit hashes every chunk with a per-build seed; the server lazy-imports route chunks from build/ and Node's ESM loader caches failed resolutions — building under a live server leaves unvisited routes 500-ing (ERR_MODULE_NOT_FOUND) even after the files come back.
