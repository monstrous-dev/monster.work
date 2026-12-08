<script lang="ts">
	import '../app.css';
	import { invalidateAll } from '$app/navigation';
	import { base, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import {
		api,
		connectionTracker,
		isHosted,
		PAIRED_LOCAL,
		PROBING,
		TOKEN_STORAGE_KEY,
		UNPAIRED_EVENT,
		type ConnectionProbe
	} from '$lib/client/api';
	import { normalizeBoard } from '$lib/client/board';
	import { stripFragment, takeHandoffToken } from '$lib/client/pair';
	import PairingGate from '$lib/components/PairingGate.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';

	let { children }: { children: import('svelte').Snippet } = $props();

	/** localStorage: a server answered from this browser at least once — the machine is installed. */
	const INSTALLED_KEY = 'monster.installed';

	// The rail badge is the mailbox's: every unread item that is not closed (ADR-0010). Every
	// figure comes through normalizeBoard, so a failed or partial answer is 0 — never NaN.
	let counts = $state(normalizeBoard(null));
	const unread = $derived(counts.unread);

	// The pairing gate (J5): the hosted SPA renders nothing of the ledger until its server accepts
	// this page. Locally the build has no API prefix and the gate can never render; in the hosted
	// build the canvas is the gate's from the first paint — 'probing' until the first probe answers —
	// until it says 'paired'. Re-probed on focus, every 15 s while not paired, when another tab
	// changes the token, and whenever any call comes back 401 (a regenerated token). One tracker
	// holds the latest probe; the shell mirrors it into `conn`.
	let conn = $state<ConnectionProbe>(isHosted ? PROBING : PAIRED_LOCAL);
	const paired = $derived(conn.state === 'paired');
	let pairing = $state(false);
	const tracker = connectionTracker({
		onChange: (probe) => {
			conn = probe;
			// A server answered once from this browser: next time it is down, offer Start before Install.
			if (isHosted && probe.state !== 'probing' && probe.state !== 'server-down') {
				try {
					window.localStorage.setItem(INSTALLED_KEY, '1');
				} catch {
					/* private mode */
				}
			}
		}
	});

	/** The Pair button: the entered token is tried before it is stored; a refused one never lands in localStorage. */
	async function pair(token: string) {
		pairing = true;
		try {
			const r = await tracker.probeNow(token);
			if (r.state === 'paired') {
				window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
				// the page's loads ran (and were refused) behind the gate: run them again, now paired
				void invalidateAll();
			}
		} finally {
			pairing = false;
		}
	}

	/**
	 * The fragment leaves the address bar without touching the history entry: same entry, same
	 * router state (pair.ts stripFragment says why — never `null`, never kit's own replaceState).
	 */
	const strip = () => stripFragment(window.history, window.location);

	/**
	 * The one-click handoff (gauntlet r5, 1a): a token handed over in the URL fragment — which a
	 * browser never sends to any server — is stored and taken back out of the address bar, then the
	 * normal probe reads it from storage. The page's loads ran behind the gate without it, so they
	 * run again once the server has accepted it. True when a token was handed over.
	 */
	function handoff(): boolean {
		const handed = takeHandoffToken(window.location, window.localStorage, strip);
		if (!handed) return false;
		void tracker.probeNow().then((r) => {
			if (r.state === 'paired') void invalidateAll();
		});
		return true;
	}

	// Which nav item is the page we are on (without the base path, and without any query). An item
	// page is reached from the inbox and leads back to it, so it lights the inbox icon; the conductor
	// home lights its own. Exactly one icon is ever lit.
	const path = $derived(page.url.pathname.slice(base.length) || '/');

	// The sidebar's own state: open by default, remembered across sessions. The slide in/out is
	// CSS (width + translateX, one transition) — no JS animation, so it stays smooth on any page.
	let railOpen = $state(true);
	$effect(() => {
		try {
			if (localStorage.getItem('monster.rail') === 'closed') railOpen = false;
		} catch {
			// storage unavailable (private mode): the default open state simply does not persist
		}
	});
	function toggleRail() {
		railOpen = !railOpen;
		try {
			localStorage.setItem('monster.rail', railOpen ? 'open' : 'closed');
		} catch {
			// storage unavailable: the rail just does not remember
		}
	}
	const current = $derived(
		path === '/'
			? '/'
			: path === '/inbox/new'
				? '/inbox/new'
				: path === '/inbox' || path.startsWith('/work/')
					? '/inbox'
					: path === '/work-types'
						? '/work-types'
						: path === '/runs'
							? '/runs'
							: path === '/projects'
								? '/projects'
								: path === '/sessions'
									? '/sessions'
									: path === '/settings'
										? '/settings'
										: null
	);

	onMount(() => {
		let alive = true;
		// The badge follows the board; pages surface their own errors, this one just goes stale.
		const refresh = async () => {
			if (!paired) return;
			try {
				const c = await api.board({});
				if (alive) counts = normalizeBoard(c);
			} catch {
				/* shown by the page that owns the data */
			}
		};
		void refresh();
		const t = setInterval(refresh, 3000);
		if (!isHosted) {
			return () => {
				alive = false;
				clearInterval(t);
			};
		}
		// At boot, and again whenever a pairing link is followed inside this very tab: a change of
		// fragment is a hashchange there, not a load, so onMount would never see it.
		if (!handoff()) void tracker.probeNow();
		const reprobe = () => {
			if (conn.state !== 'paired') void tracker.probeNow();
		};
		const onUnpaired = () => {
			if (conn.state === 'paired') void tracker.probeNow();
		};
		const onStorage = (e: StorageEvent) => {
			if (e.key === TOKEN_STORAGE_KEY) void tracker.probeNow();
		};
		const every = setInterval(reprobe, 15_000);
		window.addEventListener('focus', reprobe);
		window.addEventListener('storage', onStorage);
		window.addEventListener(UNPAIRED_EVENT, onUnpaired);
		window.addEventListener('hashchange', handoff);
		return () => {
			alive = false;
			clearInterval(t);
			clearInterval(every);
			window.removeEventListener('focus', reprobe);
			window.removeEventListener('storage', onStorage);
			window.removeEventListener(UNPAIRED_EVENT, onUnpaired);
			window.removeEventListener('hashchange', handoff);
		};
	});
</script>

<svelte:head>
	<title>monster.work</title>
</svelte:head>

{#if paired}
	<div class="shell" class:is-rail-closed={!railOpen}>
		<!-- The Midday shell: a left icon rail (mark, the four places, the toggle at the foot) beside a
		     full-bleed canvas. Every destination is an icon with a tooltip; the inbox carries its unread
		     count as a small square. The rail slides out of view on minimise and a slim handle at the
		     left edge slides it back. -->
		<aside class="rail-shell" class:is-closed={!railOpen} aria-label="Primary">
			<a class="rail-mark" href={resolve('/')} aria-label="monster.work — Chief" title="monster.work">
				<span class="rail-mark-glyph" aria-hidden="true">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M4 17V7l4 6 4-6 4 6 4-6v10" />
					</svg>
				</span>
			</a>
			<nav class="rail-nav">
				<a
					class="rail-item"
					href={resolve('/')}
					aria-current={current === '/' ? 'page' : undefined}
					aria-label="Chief"
					data-tip="Chief"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M21 12a9 9 0 1 1-9-9" /><path d="M12 8v4l2.5 2.5" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/inbox')}
					aria-current={current === '/inbox' ? 'page' : undefined}
					aria-label="Inbox{unread > 0 ? `, ${unread} unread` : ''}"
					data-tip="Inbox"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M4 4h16v16H4z" /><path d="M4 13h4l2 3h4l2-3h4" />
					</svg>
					<!-- the unread fact's homes: home's Board module and the inbox's tab headline. On both,
					     the global badge would say the same word twice with a different scope's value. -->
					{#if unread > 0 && path !== '/' && path !== '/inbox'}<span class="rail-badge ui-num" aria-hidden="true">{unread}</span>{/if}
				</a>
				<a
					class="rail-item"
					href={resolve('/inbox/new?tab=new')}
					aria-current={current === '/inbox/new' ? 'page' : undefined}
					aria-label="New item"
					data-tip="New item"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M12 5v14M5 12h14" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/work-types')}
					aria-current={current === '/work-types' ? 'page' : undefined}
					aria-label="Work types"
					data-tip="Work types"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m12 2 8 4.5v9L12 20l-8-4.5v-9z" /><path d="m12 11 8-4.5" /><path d="M12 11v9" /><path
							d="m4 6.5 8 4.5"
						/>
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/runs')}
					aria-current={current === '/runs' ? 'page' : undefined}
					aria-label="Runs"
					data-tip="Runs"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M3 12h4l3-8 4 16 3-8h4" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/projects')}
					aria-current={current === '/projects' ? 'page' : undefined}
					aria-label="Projects"
					data-tip="Projects"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/sessions')}
					aria-current={current === '/sessions' ? 'page' : undefined}
					aria-label="Sessions"
					data-tip="Sessions"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M17 3a4 4 0 1 0 4 4V3z" /><path d="M9 3h6" /><path d="M21 7v6a8 8 0 1 1-16 0V7" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/settings')}
					aria-current={current === '/settings' ? 'page' : undefined}
					aria-label="Settings"
					data-tip="Settings"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="3" /><path
							d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
						/>
					</svg>
				</a>
			</nav>
			<div class="rail-foot">
				<button
					class="rail-collapse"
					type="button"
					onclick={toggleRail}
					aria-expanded={railOpen}
					aria-label={railOpen ? 'Hide the sidebar' : 'Show the sidebar'}
					data-tip={railOpen ? 'Hide the sidebar' : 'Show the sidebar'}
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						{#if railOpen}<path d="M15 6l-6 6 6 6" />{:else}<path d="M9 6l6 6-6 6" />{/if}
					</svg>
				</button>
				<ThemeToggle compact />
			</div>
		</aside>
		{#if !railOpen}
			<button
				class="rail-handle"
				type="button"
				onclick={toggleRail}
				aria-label="Show the sidebar"
				data-tip="Show the sidebar"
			>
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M9 6l6 6-6 6" />
				</svg>
			</button>
		{/if}
		<main>
			{@render children()}
		</main>
	</div>
{:else}
	<PairingGate probe={conn} {pairing} onpair={pair} onrecheck={() => tracker.probeNow()} />
{/if}
