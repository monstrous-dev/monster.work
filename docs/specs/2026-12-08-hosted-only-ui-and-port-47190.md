# Spec — Hosted-only UI, start/install flow on app.monster.work, port 47190

Status: ready to implement · Date: 2026-12-08 · Repo: `E:\monster.work` (git, branch `main`)

Read this whole file before changing anything. Do the steps in order. Do not add features
that are not listed here. When a step says "exactly", copy the text exactly.

---

## 0. Background (why this change exists)

1. **Port clash.** monster.work's local server and the older "Chief" app both default to
   port `5190`. Today Chief (`E:\plugins.monster\chief\bin\serve.mjs`) owns 5190, so
   `http://127.0.0.1:5190/settings` shows Chief, and `app.monster.work` cannot reach
   monster.work. **Fix: monster.work moves to port `47190`.** It is in an IANA-unassigned
   range (47101–47556), below the Windows ephemeral range (49152+), and outside every
   Windows excluded port range on this machine. Chief keeps 5190. Do not touch Chief.
2. **No local frontend.** The user does not want any web UI served on their machine. The
   local server becomes **API-only** (`/api/*` and `/healthz`). The only UI is the hosted
   SPA at `https://app.monster.work`.
3. **Start / install from the hosted app.** When the local server is not reachable,
   `app.monster.work` must let the user **start it** (via the existing `monster://`
   protocol launcher) or, when it is not installed, walk them through an **install
   wizard**.

## 1. Ground rules for the implementer

- **Never kill Node processes by name** (`taskkill /IM node.exe`, `pkill node`, etc. are
  forbidden). The agent harness runs on Node. If you must stop a server, find its exact PID
  with `netstat -ano | findstr :<port>`, check its command line, and run
  `taskkill /PID <pid> /T /F`.
- **Do not stop Chief** (anything under `E:\plugins.monster\chief`).
- **Never run `ADAPTER=static npm run build` locally.** It writes into the same `app/build/`
  the local server uses. Only run `npm run build` (the node build), and only while no
  monster.work server is running from `app/build/`.
- Svelte 5 runes only (`$state`, `$derived`, `$props`, `$effect`). TypeScript strict.
  Match the existing code style (tabs, single quotes, comments explain *why*).
- Do not edit any file under `docs/wiki/` or `app/docs/wiki/` except where §9 says to.
  Leave `*.jsonl`, `journal/`, `wiki.js`, and `wiki-viewer.html` alone.
- All copy (UI text, comments, commit messages) is in English.

## 2. Files you will touch (complete list)

| # | File | What changes |
|---|------|--------------|
| A | `app/src/lib/server/env.ts` | default port 47190; new `MONSTER_LOCAL_UI` test seam |
| B | `app/src/lib/server/gate.ts` | new `no-ui` decision for non-API paths |
| C | `app/src/hooks.server.ts` | map `no-ui` → 302 to the hosted app (GET/HEAD) or 404 |
| D | `app/scripts/launch.mjs` | default port 47190; **always** opens the hosted app, never a local URL |
| E | `app/scripts/start.mjs` | default port 47190; "already up" opens nothing, just prints |
| F | `app/scripts/token.mjs` (NEW) | prints the pairing token + one-click pairing URL |
| G | `app/package.json` | add `"token": "node scripts/token.mjs"` script |
| H | `app/scripts/install-autostart.mjs` | default port string 47190 (line ~114) |
| I | `app/src/lib/client/api.ts` | the two `http://127.0.0.1:5190` fallbacks → 47190 |
| J | `app/src/lib/components/PairingGate.svelte` | new start/install states; `npm run token` hint |
| K | `app/src/lib/components/InstallWizard.svelte` (NEW) | 6-step install wizard |
| L | `app/src/routes/+layout.svelte` | remember "installed"; pass `onrecheck` to the gate |
| M | `app/vite.config.ts` | dev/preview port 47190 |
| N | `app/playwright.config.ts`, `app/e2e/global-setup.ts`, `app/e2e/seam.spec.ts` | test ports 47290/47291, `MONSTER_LOCAL_UI=1` |
| O | `app/Dockerfile` | `ARG PUBLIC_API_ORIGIN=http://127.0.0.1:47190` |
| P | `app/.env.example` | `PORT=47190`, updated comment |
| Q | `site/index.html` | every `5190` → `47190` (4 places) |
| R | `README.md` | port references, "no local UI", `npm run token` |
| S | tests: `env.test.ts`, `gate.test.ts`, `hooks.server.test.ts`, `launch.test.ts`, `start.test.ts`, `capabilities.test.ts`, `api.test.ts` | update + add cases (see §8) |

Find every remaining occurrence with:

```bash
cd /e/monster.work
grep -rn "5190" app/src app/scripts app/e2e app/vite.config.ts app/playwright.config.ts app/Dockerfile app/.env.example site/index.html README.md
```

---

## 3. Step A — `app/src/lib/server/env.ts`

1. Change both defaults from `5190` to `47190`:
   - `port: parsed.PORT ?? 5190,` → `port: parsed.PORT ?? 47190,`
   - the doc comment `/** Default 5190 — ... */` → `/** Default 47190 — the port the Doorway, the launcher and the hosted SPA expect. */`
2. Add a test seam to the zod `schema`, next to `MONSTER_NO_PROCESSOR`:

   ```ts
   /** A test seam: the built server also serves its pages (e2e only). Never set it for a real run — the UI lives at app.monster.work. */
   MONSTER_LOCAL_UI: z.enum(['1', 'true', '0', 'false']).optional(),
   ```

3. Add to `interface MonsterEnv`:

   ```ts
   /** True only when MONSTER_LOCAL_UI is set (e2e). The local server is API-only otherwise. */
   localUi: boolean;
   ```

4. In `parseEnv` return object add:

   ```ts
   localUi: parsed.MONSTER_LOCAL_UI === '1' || parsed.MONSTER_LOCAL_UI === 'true',
   ```

## 4. Step B — `app/src/lib/server/gate.ts`

1. Add an exported pure helper:

   ```ts
   /** The only paths the local server answers: the REST API and the liveness probe. Everything else is UI, and the UI lives at app.monster.work. */
   export function isApiPath(path: string): boolean {
   	return path === '/healthz' || path === '/api' || path.startsWith('/api/');
   }
   ```

2. Add `| { kind: 'no-ui' }` to the `GateDecision` union type.
3. Add `localUi: boolean;` to the `GateInput` interface (with a one-line comment).
4. In `gateRequest`, **right after** the 421 non-loopback-host check and **before**
   `if (PUBLIC_PATHS.has(i.path))`, insert:

   ```ts
   if (!i.localUi && !isApiPath(i.path)) return { kind: 'no-ui' };
   ```

   The order matters: a non-loopback Host must still get 421 first (DNS-rebinding protection).

## 5. Step C — `app/src/hooks.server.ts`

1. Pass the new input field into `gateRequest({...})`:

   ```ts
   localUi: dev || env.localUi,
   ```

   (`dev` is already imported from `$app/environment`. `npm run dev` stays a developer
   tool and keeps serving pages. Only the built server is API-only.)
2. Add a case to the `switch (decision.kind)`:

   ```ts
   case 'no-ui': {
   	// No local frontend (user decision 2026-12-08): the UI lives at the hosted app. A browser
   	// that lands here (an old bookmark, a typed URL) is sent there; anything else gets a 404.
   	if (req.method === 'GET' || req.method === 'HEAD') {
   		const target = (env.appOrigin ?? 'https://app.monster.work') + event.url.pathname + event.url.search;
   		return withHeaders(new Response(null, { status: 302, headers: { location: target } }), SECURITY_HEADERS);
   	}
   	return withHeaders(jsonError(404, 'no local UI — open https://app.monster.work'), SECURITY_HEADERS);
   }
   ```

3. Do **not** change the `building` or `isSubRequest` early returns.

## 6. Step D/E/F/G/H — scripts

### D. `app/scripts/launch.mjs`

1. `resolveTarget`: `Number(env.PORT) || 5190` → `Number(env.PORT) || 47190`.
2. Add a constant near the top: `export const DEFAULT_APP_ORIGIN = 'https://app.monster.work';`
3. Change `hostedUrl` so it keeps the requested path:

   ```js
   /** The hosted URL for a handoff: origin + path + the token in the fragment (stripped by the app on boot). */
   export function hostedUrl({ appOrigin, token }, pathname = '/') {
   	return `${String(appOrigin).replace(/\/+$/, '')}${pathname}#token=${encodeURIComponent(token)}`;
   }
   ```

4. In `main()`, the browser must **always** open the hosted app. It must never open
   `t.baseUrl`. Replace the `destination` helper with:

   ```js
   /** Where the browser goes: the hosted app, paired via the fragment when the server can hand over a token (no local UI, 2026-12-08). */
   const destination = async () => {
   	const p = hosted ? '/' : targetPath(argv[0]);
   	const handoff = await fetchHandoff(t.baseUrl, { fetchImpl });
   	return handoff ? hostedUrl(handoff, p) : DEFAULT_APP_ORIGIN + p;
   };
   ```

   Then:
   - Delete the now-unused `const url = t.baseUrl + targetPath(argv[0]);` line, and replace
     every remaining use of `url` with `await destination()`. That includes the
     spawn-failed branch: it opens `DEFAULT_APP_ORIGIN + '/'`, because its gate explains
     what to do.
   - Log lines must never contain the token. Use the text `the hosted app` instead of
     the URL wherever the URL could carry `#token=`.
   - Keep `hostedRequested` and `targetPath` as they are. `monster://launch` and
     `monster://launch/hosted` now both open the hosted app.
5. Update the file header comment (steps 1–3) so it says the hosted app opens, not a local page.

### E. `app/scripts/start.mjs`

1. `process.env.PORT ??= '5190';` → `process.env.PORT ??= '47190';`
2. In `guard()`, when `isUs(probe)` is true: **remove** the `openBrowser(...)` call. Change
   the log line to exactly:

   ```
   [monster.work] already up at ${t.baseUrl} — nothing to start. The app is at https://app.monster.work
   ```

   Return `0` as before. Remove `openBrowser` from the import if it is now unused. Keep
   `spawnImpl` out of the deps if nothing uses it. Update the JSDoc and the header comment.
3. After the guard returns `null`, and before `await import('../build/index.js')`, print one line:

   ```js
   console.log(`[monster.work] API on http://127.0.0.1:${process.env.PORT} — no local UI; open https://app.monster.work`);
   ```

### F. `app/scripts/token.mjs` (new file)

This replaces "open 127.0.0.1:5190/settings to copy the token", since there is no local UI
any more. Model it on `launch.mjs`: pure helpers, then a guarded `invokedDirectly` main.

```js
#!/usr/bin/env node
// token.mjs — prints this machine's pairing token and a one-click pairing link for the hosted
// app. There is no local UI (2026-12-08), so this is how a person gets the token by hand.
// Reads GET /api/settings over loopback with no Origin header (the gate passes it, like curl).
//
//   npm run token

import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { DEFAULT_APP_ORIGIN, fetchHandoff, hostedUrl, loadDotEnv, resolveTarget } from './launch.mjs';

/** The lines to print. A pure function, so it can be tested. */
export function tokenLines(handoff, baseUrl) {
	if (!handoff) {
		return [
			`[monster.work] no answer from ${baseUrl}, or APP_ORIGIN is not set in app/.env.`,
			'Start the server first (npm start), and make sure app/.env has APP_ORIGIN=https://app.monster.work.'
		];
	}
	return [`Pairing token: ${handoff.token}`, `One-click pairing link: ${hostedUrl(handoff)}`];
}

// invokedDirectly guard copied from launch.mjs, then:
//   await loadDotEnv();
//   const t = resolveTarget();
//   const handoff = await fetchHandoff(t.baseUrl);
//   for (const l of tokenLines(handoff, t.baseUrl)) console.log(l);
//   process.exitCode = handoff ? 0 : 1;
```

Copy the `invokedDirectly` block from `launch.mjs` exactly. `DEFAULT_APP_ORIGIN` is
exported from `launch.mjs` in step D. If you prefer not to import it, remove it from the
import list.

### G. `app/package.json`

Add to `"scripts"`, after `"launch"`: `"token": "node scripts/token.mjs",`

### H. `app/scripts/install-autostart.mjs`

`port = process.env.PORT || '5190',` → `port = process.env.PORT || '47190',`. Change the
message `the server comes up on http://127.0.0.1:${port} (or, if a copy is already up, the browser simply opens)`
to `the API comes up on http://127.0.0.1:${port}; open https://app.monster.work to use it`.

## 7. Step I/J/K/L — the hosted SPA (the start + install flow)

### I. `app/src/lib/client/api.ts`

Replace both `'http://127.0.0.1:5190'` literals (in `serverUrl()` and `serverAddress()`)
with `'http://127.0.0.1:47190'`. Change nothing else in this file.

### L. `app/src/routes/+layout.svelte`

1. Add a constant: `const INSTALLED_KEY = 'monster.installed';`
2. Mark the machine as installed whenever a probe says paired. Extend the tracker's
   `onChange`:

   ```ts
   const tracker = connectionTracker({
   	onChange: (probe) => {
   		conn = probe;
   		// A server answered once from this browser: next time it is down, offer Start before Install.
   		if (isHosted && probe.state !== 'probing' && probe.state !== 'server-down') {
   			try { window.localStorage.setItem(INSTALLED_KEY, '1'); } catch { /* private mode */ }
   		}
   	}
   });
   ```

   ("unpaired" also proves a server is installed, so it counts too.)
3. Pass a re-check callback to the gate:
   `<PairingGate probe={conn} {pairing} onpair={pair} onrecheck={() => tracker.probeNow()} />`

### J. `app/src/lib/components/PairingGate.svelte`

Add the prop `onrecheck: () => Promise<unknown>`. Keep `probe`, `pairing`, `onpair`
unchanged. Keep the title, lede, live region, and the token form for the `unpaired`
state.

**State to add (component-local):**

```ts
let installed = $state(false);        // read once in $effect on mount from localStorage 'monster.installed' === '1'
let mode = $state<'idle' | 'starting' | 'start-failed' | 'wizard'>('idle');
let startedAt = $state(0);
```

**Behaviour by `phase`:**

1. `probing`: unchanged.
2. `server-down`:
   - The token form is **hidden** in this phase. You cannot pair with a server that is not running.
   - `mode === 'idle'` and `installed === true`: show a primary
     `<Button>` "Start monster.work". Clicking it does
     `window.location.href = 'monster://launch/hosted'`, sets `mode = 'starting'` and
     `startedAt = Date.now()`. Below it, show a muted link-button "Not installed on this
     computer? Install it", which sets `mode = 'wizard'`.
   - `mode === 'idle'` and `installed === false`: show a primary `<Button>` "Install
     monster.work" (sets `mode = 'wizard'`) and a muted link "Already installed? Start it",
     which does the same as the Start button above.
   - `mode === 'starting'`: show the `Spinner` component (`$lib/components/ui/Spinner.svelte`) and the text
     exactly: `Starting monster.work… If your browser asks to open monster.work, choose Open.`
     While in this mode, call `onrecheck()` every 2000 ms (use `setInterval` inside an
     `$effect` that returns a cleanup). After 30 000 ms since `startedAt`, if `phase` is
     still `server-down`, set `mode = 'start-failed'`.
   - `mode === 'start-failed'`: text exactly:
     `Nothing started. If your browser didn't offer to open monster.work, the launcher isn't installed on this computer.`
     Then a primary button "Install monster.work" (`mode = 'wizard'`) and a link-button
     "Try again" (repeats the Start action).
   - `mode === 'wizard'`: render `<InstallWizard onrecheck={onrecheck} onclose={() => (mode = 'idle')} />`
     instead of all the content above.
3. When `phase` changes away from `server-down`, reset `mode = 'idle'` (an `$effect`).
4. `unpaired` with `detail === null`: replace the old "Get it from this computer:
   127.0.0.1:…/settings → Connection" paragraph with exactly:
   `Get the token on this computer: run <code>npm run token</code> in the app folder.`
5. `wrong-token`: replace the "regenerate it in Settings → Connection" link with:
   `That token wasn't accepted — run <code>npm run token</code> in the app folder and paste the new one.`
6. `origin`: replace the text with:
   `This server does not allow this app yet — add <code>APP_ORIGIN=https://app.monster.work</code> to <code>app/.env</code> and restart it.`
7. Delete the old `server-down` help paragraph (`Start it with node scripts/start.mjs …`).
   It is replaced by the flow above.
8. Remove `settingsHref`, `serverAddress`, and the `settingsQuery` import if they become
   unused. `svelte-check` must stay clean.

### K. `app/src/lib/components/InstallWizard.svelte` (new)

Props: `onrecheck: () => Promise<unknown>`, `onclose: () => void`.
State: `let step = $state(0);`. There are 6 steps (index 0–5). Render, inside the same
`.gate-box` width:

- A heading `Install monster.work`, then `Step {step + 1} of 6 — {title}`.
- The step's one-line **why**, as a `<p class="gate-lede">`.
- Each command in its own `<pre class="mono">` block, with a small `Copy` link-button next to
  it that runs `navigator.clipboard.writeText(cmd)`. After a copy, show `Copied` for 1.5 s.
- Footer: `Back` (hidden on step 0), and `Next` as the primary button on steps 0–4. Add a link
  `Cancel` that calls `onclose`.

Use exactly these steps (commands are Windows PowerShell):

| # | Title | Why (one line) | Commands |
|---|-------|----------------|----------|
| 0 | Check what you need | monster.work runs on Node 22 or newer and is downloaded with git. | `node -v` · `git --version` |
| 1 | Download it | This puts the app in a folder called monster.work. | `git clone https://github.com/monstrous-dev/monster.work.git` · `cd monster.work\app` |
| 2 | Install and build | Installs the dependencies and builds the local API server. | `npm install` · `npm run build` |
| 3 | Allow this web app | The settings file lets app.monster.work talk to your computer, on port 47190. | `Copy-Item .env.example .env` |
| 4 | One-click start | Lets this page start monster.work for you, and starts it every time you log in. Windows only. | `npm run install-launcher` · `npm run install-autostart` |
| 5 | Start and connect | Start it once. This page connects by itself when the server answers. | `npm start` |

Extra text per step:

- Step 0, under the commands (muted): `If node -v prints less than v22, install Node from nodejs.org first. Optional, for running work items: npm i -g @the-open-engine/zeroshot`.
- Step 4, under the commands (muted): `On macOS or Linux, skip this step and use npm start.`
- Step 5: show a primary `<Button>` "Start monster.work" (sets `window.location.href = 'monster://launch/hosted'`)
  above the `npm start` block. Below it, a live line that calls `onrecheck()` every 2000 ms
  while step 5 is shown (an `$effect` with cleanup) and shows `Waiting for your server on
  127.0.0.1:47190…` with the Spinner. You do not need to detect success here: once the
  server answers, the layout's probe leaves `server-down`, and the gate (and this wizard)
  goes away on its own.

Styling: reuse the gate's existing classes (`gate-box`, `gate-lede`, `gate-help`, `kicker`)
and the `Button` component. Do not add new colours. Keep the CSS small and scoped.

## 8. Step M/N/O/P/Q/R — config, tests, docs

- **M** `app/vite.config.ts`: `port: 5190` → `port: 47190` (both `server` and `preview`).
  Keep `strictPort: true`.
- **N** `app/playwright.config.ts`: `PORT = 5290` → `47290`. `APP_ORIGIN` →
  `'http://127.0.0.1:47291'`. Add `MONSTER_LOCAL_UI: '1'` to `webServer.env`, with the comment
  `// the e2e journeys drive the pages; a real run is API-only`. Update the header comment
  (port numbers, and the extra seam). `app/e2e/global-setup.ts`: `5290` → `47290`.
  `app/e2e/seam.spec.ts`: `HOSTED = 'http://127.0.0.1:47291'`.
- **O** `app/Dockerfile`: `ARG PUBLIC_API_ORIGIN=http://127.0.0.1:47190` and the comment on
  line 3. (Railway has no `PUBLIC_API_ORIGIN` variable set, so this default is what ships.)
- **P** `app/.env.example`: `PORT=47190`. Change the comment to
  `# Loopback only. 47190 is the port the Doorway, the launcher and app.monster.work expect (5190 belongs to chief).`
- **Q** `site/index.html`: replace `5190` with `47190` in all four places (the curl example
  around line 397, "one port — 5190" around line 436, the text around line 502, and the
  `fetch('http://127.0.0.1:5190/healthz'` around line 619).
- **R** `README.md`: replace `5190` with `47190`. Replace the "Port 5190 is inherited from
  chief" note with: `> monster.work uses port **47190** so it never collides with chief (5190) or common dev servers.`
  Add a short "No local UI" paragraph under "Run it locally": the built server answers only
  `/api/*` and `/healthz`; any page URL redirects to `https://app.monster.work`; get the
  pairing token with `npm run token`; `npm run dev` still serves pages, for development only.

### Tests to update or add (vitest, `cd app && npm run test`)

1. `src/lib/server/env.test.ts`: the default `port` is `47190`; the default `localUi` is `false`;
   `MONSTER_LOCAL_UI: '1'` → `localUi: true`. Fix any fixture that lists the full parsed
   object (add `localUi: false`).
2. `src/lib/server/gate.test.ts`: every `gateRequest` input gets `localUi: false`, unless the
   test needs pages. Change port literals 5190 → 47190. Add these cases:
   - `isApiPath`: true for `/healthz`, `/api`, `/api/items`; false for `/`, `/settings`,
     `/_app/immutable/x.js`, `/apix`.
   - `/settings` with a loopback Host and `localUi: false` → `{ kind: 'no-ui' }`.
   - `/settings` with `localUi: true` → not `no-ui` (it passes as before).
   - A non-loopback Host on `/settings` → still 421, not `no-ui`.
3. `src/hooks.server.test.ts`: the env mock gets `port: 47190, localUi: false`, and
   `LOOPBACK = '127.0.0.1:47190'`. Add:
   - `GET /settings?tab=checks` → status 302, `location` = `https://app.monster.work/settings?tab=checks`, and `resolve` was not called.
   - `POST /settings` → status 404.
   - `GET /api/items` with no Origin → still 200 (regression).
   - The existing `'/[fallback]'` prerender test must still pass. It runs with
     `building = true`, so it returns before the gate.
4. `src/lib/server/launch.test.ts`: 5190 → 47190 everywhere. Rewrite the expectations so that
   **every** `openBrowser`/spawn browser call goes to an `https://app.monster.work…` URL,
   never to `http://127.0.0.1…`. Add: `hostedUrl({appOrigin:'https://a.b', token:'t'}, '/settings')`
   → `'https://a.b/settings#token=t'`. Add: with no handoff, `monster://launch/settings` →
   opens `https://app.monster.work/settings`.
5. `src/lib/server/start.test.ts`: 5190 → 47190. The "already up" test now asserts that **no**
   spawn/browser call happened, that the return value is `0`, and that the log contains
   `https://app.monster.work`.
6. `src/lib/server/capabilities.test.ts`, `src/lib/client/api.test.ts`: 5190 → 47190.
7. Optional, small: `src/lib/server/token.test.ts` for `tokenLines` (handoff → 2 lines with
   the token and the `#token=` link; null → 2 lines mentioning `npm start` and `APP_ORIGIN`).

## 9. Wiki (one entry only)

Add one decision note, `docs/wiki/decisions/monster-work-moves-to-port-47190-hosted-only-ui.md`,
in the same frontmatter format as its siblings (`type: Decision`, `title`, `description`,
`timestamp`). In 5–10 lines it says: the old port clashed with chief; the new port and why
it was chosen; the local server is API-only; page URLs redirect; `npm run token`; the
`MONSTER_LOCAL_UI` e2e seam. Add one line for it to `docs/wiki/decisions/index.md`.

## 10. Verification (all must pass before you report done)

Run, in `app/`:

```bash
npm run check        # svelte-check: 0 errors, 0 warnings
npm run lint         # prettier + eslint clean (run `npm run format` first if only formatting fails)
npm run test         # vitest: all green
```

Then grep. This must print **nothing**:

```bash
cd /e/monster.work
grep -rn "5190" app/src app/scripts app/e2e app/vite.config.ts app/playwright.config.ts app/Dockerfile app/.env.example site/index.html README.md | grep -v "chief"
```

(The README may mention `chief (5190)` once. That line contains "chief" and is filtered out.)

Do **not** run `npm run test:e2e`, `ADAPTER=static npm run build`, or start or stop any server.
The user does the live migration (§11).

## 11. Live migration (for the user, after merge — do not do this yourself)

1. In `E:\monster.work\app\.env` (gitignored, so it is not part of the commit), change
   `PORT=5190` to `PORT=47190` and fix the comment above it.
2. `cd E:\monster.work\app && npm run build && npm start`. It prints the API line. Chief
   keeps 5190.
3. Push to `main`. Railway rebuilds `app.monster.work` with `PUBLIC_API_ORIGIN=http://127.0.0.1:47190`.
4. Open `https://app.monster.work`. An existing pairing still works (the token lives in this
   browser's localStorage, and the server's token did not change). Otherwise run `npm run token`.
5. Check that `http://127.0.0.1:47190/settings` redirects to `https://app.monster.work/settings`.

## 12. Acceptance criteria

- [ ] The built local server defaults to port 47190. `PORT` in `.env` still overrides it.
- [ ] With the built server, any non-`/api/*`, non-`/healthz` GET/HEAD returns 302 to `APP_ORIGIN` (default `https://app.monster.work`) with path and query kept; other methods get 404. A non-loopback Host still gets 421.
- [ ] `/api/*` and `/healthz` behave exactly as before (all existing seam tests pass).
- [ ] `npm run dev` still serves pages (dev only); e2e runs with `MONSTER_LOCAL_UI=1` on 47290/47291.
- [ ] `monster://launch…` never opens a `127.0.0.1` URL; it opens the hosted app, paired via `#token=` when possible.
- [ ] `npm start` with a copy already running opens no browser and prints the hosted URL.
- [ ] `npm run token` prints the token and a one-click pairing link, or a clear "start it / set APP_ORIGIN" message.
- [ ] On app.monster.work with the server down: "Start monster.work" is primary if this browser has seen a server before, otherwise "Install monster.work". Start polls every 2 s for up to 30 s, then offers the install wizard.
- [ ] The install wizard shows the 6 steps from §7.K with copy buttons, and connects on its own once the server answers.
- [ ] No UI text tells the user to open `127.0.0.1:…/settings` any more.
- [ ] `npm run check`, `npm run lint`, `npm run test` are green, and the §10 grep is empty.
- [ ] One wiki decision note added (§9). Nothing else in the wiki changed.

## 13. Out of scope (do not do)

- Changing Chief, its port, or its processes.
- Auto-detecting "installed" from the web page in any other way (a browser cannot query the
  registry; the localStorage flag plus the 30 s start timeout is the agreed heuristic).
- A downloadable installer (.exe/.msi), macOS/Linux launchers, or a hosted API.
- Removing the UI code from the node build (it is simply never served).
