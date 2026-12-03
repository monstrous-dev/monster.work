# monster.work

**Dev-work intake that runs through [zeroshot](https://github.com/the-open-engine/zeroshot).**
Describe the work once; monster.work files it, hands it to a zeroshot cluster (conductor, workers,
verifier — through your own `pi` provider), and shows you the outcome and the receipt. Everything
runs on your machine, against your own folders.

monster.work is a fresh rebuild of the **chief** dev-work webapp (a full product port, not a port
of its code) with zeroshot as the execution core: work items link to zeroshot run ids, zeroshot's
own per-run records stay the source of truth, and the webapp owns only a thin management domain —
intake → work item → run. chief's ADRs 0001–0022 are the behaviour spec; the relevant ones here:
ADR-0017 (pairing token gates browser-origin access), ADR-0018 (monorepo, dual adapter),
ADR-0019 (zeroshot is the core), ADR-0021 (thin manager), ADR-0022 (server always up).

## Monorepo layout

```
monster.work/
├── site/                  The Doorway — static one-pager (index.html, nginx Dockerfile)
├── app/                   The product — SvelteKit 2 · Svelte 5 runes · TypeScript strict · node:sqlite
│   ├── src/hooks.server.ts        the W3 seam: loopback Host · Origin allowlist · pairing token (ADR-0017)
│   ├── src/lib/server/            env (zod) · db (WAL + migrations) · gate · pairing · intake · workitems · zeroshot
│   ├── src/lib/client/api.ts      thin typed fetch wrapper (same-origin locally, token + origin in the hosted SPA)
│   ├── src/routes/                /inbox · /inbox/new · /work/[publicId] · /settings · /healthz · /api/*
│   └── scripts/start.mjs          the production launcher (binds 127.0.0.1:5190)
├── docs/wiki/             the OKF knowledge wiki (project memory)
└── .monster/              planning dossiers (grill-docs handoffs)
```

Two shapes, one codebase:

| `ADAPTER` | What it is | Where it runs |
|---|---|---|
| `node` (default) | The local server: SSR pages, REST API, SQLite, zeroshot runner | `http://127.0.0.1:5190` on your machine |
| `static` | The hosted SPA: the same pages, client-rendered, calling the local server cross-origin with the pairing token | `https://app.monster.work` (any static host) |

The Doorway (`site/`) is served at the apex, `https://monster.work`.

## Prerequisites

- **Node ≥ 22** (built in `node:sqlite`; verified on v24.15.0) and npm.
- **zeroshot CLI v7.x** on PATH — only needed to *run* work items (`npm i -g @the-open-engine/zeroshot`;
  on Windows the registry plugin's native patch applies). Without it the app works, intake works,
  and "Run with zeroshot" answers a clear 503.
- pi, configured as zeroshot's provider (`zeroshot providers set-default pi`).

## Run it locally

```bash
cd app
npm install
npm run dev            # http://127.0.0.1:5190 — vite dev, loopback only, strict port
```

Production shape (what the login auto-start of ADR-0022 will launch):

```bash
cd app
npm run build
npm start              # = node scripts/start.mjs → HOST=127.0.0.1 PORT=5190 node build/index.js
```

> **Port 5190 is inherited from chief.** While chief still runs on this machine, give monster.work
> its own port for dev: `PORT=5191 npm run dev -- --port 5191` (PowerShell: `$env:PORT=5191; npm run dev -- --port 5191`).
> `PORT` must match, because the seam pins the Host check to it.

`npm start` is the only supported way to run the build: the server **refuses to boot on a
non-loopback `HOST`** (a bare `node build/index.js` exits with a clear message), so it can never
slip onto the LAN by accident.

### Environment

Every key is optional; copy `app/.env.example` to `app/.env` to override.

| Key | Default | Meaning |
|---|---|---|
| `PORT` | `5190` | The local server's port. The Doorway and the hosted SPA both expect 5190. |
| `HOST` | `127.0.0.1` | Bind address. Loopback only — enforced at boot. |
| `MONSTER_WORK_HOME` | `~/.monster.work` | Holds `monster.db` and `items/<publicId>/` (spec + run receipts). |
| `APP_ORIGIN` | *(unset)* | The hosted SPA's origin, e.g. `https://app.monster.work` — the **only** browser origin allowed cross-origin, and only with the pairing token. Unset = no cross-origin access at all. |
| `ADAPTER` | `node` | Build-time only: `node` or `static`. |
| `PUBLIC_API_ORIGIN` | *(empty)* | Build-time only, static build: the local server the SPA calls, e.g. `http://127.0.0.1:5190`. |

### Quality gates

```bash
cd app
npm run check          # svelte-check (strict TS + Svelte 5)
npm run test           # vitest — intake contract · gate decisions · hook on the wire · receipt parser · runner · db · env
npm run build          # adapter-node
ADAPTER=static npm run build   # adapter-static → build/spa.html (+ index.html copy)
npm run lint           # prettier --check + eslint (flat config)
```

## The seam (ADR-0017)

Every request to the local server passes `app/src/hooks.server.ts`; the rules are pure and
unit-tested in `gate.ts`:

1. **Host must be loopback** — `127.0.0.1:<port>` or `localhost:<port>`, else **421**. (DNS-rebinding protection.)
2. **No `Origin` header** → a same-origin local request (curl, a pi session, the app's own SSR
   fetch): passes untouched, no token needed.
3. **With an `Origin`** it must equal `APP_ORIGIN`, else **403** with no CORS headers at all.
4. **`OPTIONS`** from the allowed origin is answered (allow-origin, allow-headers
   `x-monster-token`, allow-methods, `allow-private-network) — a preflight never carries the token and is never asked for it.
5. Anything else from the allowed origin needs **`x-monster-token`** equal to the stored pairing
   token, else **401** — a *readable* 401 (CORS headers included), so the hosted SPA can re-pair.
6. **`/healthz` is the one public path**: liveness is a single bit and the Doorway needs it
   cross-origin; it answers with `Access-Control-Allow-Origin: *`. Host check still applies.

The token is generated at first boot (`crypto.randomUUID`), lives in the `settings` table, and is
shown on `/settings` with copy and regenerate. The hosted SPA keeps it in `localStorage`
(`monster.token`) and prompts for it on the first 401. Kit's own internal SSR fetch
(`event.isSubRequest`) and build-time rendering (`building`) inherit or skip the gate — they are not
network traffic.

Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) are set on every response.

## API

| Method & path | Body | Returns |
|---|---|---|
| `POST /api/intake` | `{ title ≥3, spec ≥10, targetProject? }` — `rawText` accepted as an alias for `spec` | **201** the work item (status `intake`); **400** `{ error: "field: message" }` |
| `GET /api/items` | | `{ items }` newest first, each with its latest run |
| `GET /api/items/[publicId]` | | the item with all its runs; **404** |
| `POST /api/items/[publicId]/run` | | **202** `{ run, item }` — spawns `zeroshot run items/<publicId>/spec.md --no-isolation --provider pi --quiet --result-file …` (≥ 20 min rope); **409** if a run is live; **503** if the CLI is missing |
| `GET /api/board` | | counts by status |
| `GET /api/settings` | | token, storage paths, port, `APP_ORIGIN`, zeroshot version |
| `POST /api/settings/token` | | a new pairing token (the old one stops at once) |
| `GET /healthz` | | `{ status: "ok", schema }` after a `SELECT 1`; 503 if the DB is dead |

Runs are written to the ledger *before* the child exists; the outcome (zeroshot's `runId`,
`outcome`/`code`/`kind`, or the stderr tail on failure) lands on `runs` and the item mirrors it:
`done` · `review` (receipt says it is waiting on a human) · `failed`. A restart fails any run still
marked `running` (no resume in v1) and sends its item back as `failed`. Live clusters are stopped on
shutdown **by their recorded pid only** — never by image name.

## Deploy

**Doorway (apex).** `site/` is one self-contained file — any static host. With Docker:

```bash
docker build -t monster-work-site site/
docker run -p 8080:80 monster-work-site     # nginx with SPA fallback + /healthz
```

**App surface (`app.monster.work`).** Static build of the SPA; the local server must know the origin:

```bash
# local server side
APP_ORIGIN=https://app.monster.work npm start
# build the hosted SPA
cd app && ADAPTER=static PUBLIC_API_ORIGIN=http://127.0.0.1:5190 npm run build
```

Serve `app/build/` with any static host, rewriting unknown paths to `/spa.html` (`index.html` is a
copy of the shell so `/` works without rules). Railway: one static service for `site/`, one for
`app/build/`, custom domain at the apex and `app.` respectively.

## Roadmap (phase 2+)

- A proper pairing screen in the hosted SPA (today: a prompt on the first 401).
- In-process pi for intake grilling and work-item conversations, streamed over SSE (ADR-0020).
- Bits UI + a component kit on the tokens in `app.css`; Impeccable utilities.
- Login auto-start and a single-instance lock for the local server (ADR-0022).
- Surfacing zeroshot's human approvals and run events as the feed (ADR-0021).

## More

`docs/wiki/` is the project's knowledge base (decisions, rules, learnings) — start at
`docs/wiki/overview.md`. The planning dossiers under `.monster/` record how this shape was chosen.
