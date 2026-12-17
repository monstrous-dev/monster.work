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
	import { CHANGELOG } from '$lib/client/changelog';
	import { railCol, toggleRailCol } from '$lib/client/railcol.svelte';
	import { railSlot } from '$lib/client/rail-slot.svelte';
	import { stripFragment, takeHandoffToken } from '$lib/client/pair';
	import PairingGate from '$lib/components/PairingGate.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import SidebarNotifications from '$lib/components/SidebarNotifications.svelte';
	import InflightModal from '$lib/components/InflightModal.svelte';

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
	const current = $derived(
		path === '/'
			? '/'
			: path === '/chief'
				? '/chief'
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
											: path === '/tools'
												? '/tools'
												: null
	);

	// ——— the layout-owned shell ———
	// This file draws the whole frame: the left icon rail, the content container (app header +
	// main) and the RIGHT SIDEBAR column (with its collapse toggle and reopen handle). Pages only
	// say what their page IS — the shared containers and the sidebar live here. The sidebar is
	// on EVERY page: the page mounts <PageRail> and that snippet lands in railSlot, rendered inside
	// the <aside class="rail-col"> below.
	const fillsViewport = $derived(path === '/' || path === '/chief' || path === '/inbox');

	/** The one context word the app header shows (the rail destination this route belongs to). */
	function sectionFor(p: string): string | null {
		if (p === '/') return 'Work';
		if (p === '/chief') return 'Chief';
		if (p === '/inbox' || p === '/inbox/new' || p.startsWith('/work/')) return 'Inbox';
		if (p === '/work-types' || p.startsWith('/work-types/')) return 'Work types';
		if (p === '/runs' || p.startsWith('/session/')) return 'Runs';
		if (p === '/projects') return 'Projects';
		if (p === '/sessions' || p.startsWith('/chat/')) return 'Sessions';
		if (p === '/tools') return 'Tools';
		if (p === '/settings') return 'Settings';
		return null;
	}
	const sectionLabel = $derived(sectionFor(path));

	/** The sidebar footer's build note, read from the changelog (the one source of the version). */
	const appVersion = CHANGELOG[0]?.version ?? 'dev';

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
	<div class="shell">
		<!-- The Midday shell: a left icon rail (mark, the four places, the toggle at the foot) beside a
		     full-bleed canvas. Every destination is an icon with a tooltip; the inbox carries its unread
		     count as a small square. -->
		<aside class="rail-shell" aria-label="Primary">
			<a class="rail-mark" href={resolve('/')} aria-label="monster.work — Work" title="monster.work">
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
					aria-label="Work"
					data-tip="Work"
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
						<path d="M6 5v11" /><path d="M12 5v6" /><path d="M18 5v14" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/chief')}
					aria-current={current === '/chief' ? 'page' : undefined}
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
						<path d="M3.5 21 14 3" /><path d="M20.5 21 10 3" /><path d="M15.5 21 12 15l-3.5 6" /><path d="M2 21h20" />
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
						<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path
							d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"
						/>
					</svg>
					<!-- the unread fact's homes: home's Board module and the inbox's tab headline. On both,
					     the global badge would say the same word twice with a different scope's value. -->
					{#if unread > 0 && path !== '/' && path !== '/inbox'}<span class="rail-badge ui-num" aria-hidden="true">
							{unread}
						</span>{/if}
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
						<path d="M5 12h14" /><path d="M12 5v14" />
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
						<path
							d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
						/><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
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
						<path
							d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"
						/>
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
						<path
							d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
						/>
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
						<path d="M10 2v2" /><path d="M14 2v2" /><path
							d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"
						/><path d="M6 2v2" />
					</svg>
				</a>
				<a
					class="rail-item"
					href={resolve('/tools')}
					aria-current={current === '/tools' ? 'page' : undefined}
					aria-label="Tools"
					data-tip="Tools"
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
						<path
							d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
						/>
					</svg>
				</a>
			</nav>
		</aside>
		<div class="canvas">
			<!-- the shared two-column canvas: the page column (app header + main) beside the right
			     sidebar. Without a sidebar the grid is one column and the page fills it. -->
			<div class="work-grid has-rail" class:fills-viewport={fillsViewport} class:is-railcol-closed={!railCol.open}>
				<div class="content-pane">
					<!-- the app header, modelled on data.monster's: browser-style back/forward history
					     beside the section context chip, and the actions (notifications, theme, settings)
					     at the far end. No breadcrumb: the chip names the destination once. -->
					<header class="app-header">
						<div class="app-header-left">
							<div class="nav-history-group" role="group" aria-label="Navigation history">
								<button
									type="button"
									class="nav-history-btn"
									title="Back"
									aria-label="Back"
									onclick={() => window.history.back()}
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />
									</svg>
								</button>
								<button
									type="button"
									class="nav-history-btn"
									title="Forward"
									aria-label="Forward"
									onclick={() => window.history.forward()}
								>
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
										aria-hidden="true"
									>
										<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
									</svg>
								</button>
							</div>
							{#if sectionLabel}
								<span class="brand-divider" aria-hidden="true">·</span>
								<span class="header-context" title={sectionLabel}>{sectionLabel}</span>
							{/if}
						</div>
						<div class="app-header-actions">
							<SidebarNotifications />
							<ThemeToggle compact />
							<a
								class="header-action"
								class:is-current={current === '/settings'}
								href={resolve('/settings')}
								aria-label="Settings"
								aria-current={current === '/settings' ? 'page' : undefined}
								title="Settings"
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
						</div>
					</header>
					<main>{@render children()}</main>
				</div>
				<aside class="rail-col" aria-label={railSlot.label}>
					<div class="rail-col-bar">
						<button
							class="rail-col-toggle"
							type="button"
							onclick={toggleRailCol}
							aria-expanded={railCol.open}
							aria-label={railCol.open ? 'Hide the sidebar' : 'Show the sidebar'}
							data-tip={railCol.open ? 'Hide the sidebar' : 'Show the sidebar'}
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
								{#if railCol.open}<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path
										d="m8 9 3 3-3 3"
									/>{:else}<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path
										d="m10 15-3-3 3-3"
									/>{/if}
							</svg>
						</button>
					</div>
					{#if !railCol.open}
						<button
							class="rail-col-handle"
							type="button"
							onclick={toggleRailCol}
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
								<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /><path d="m10 15-3-3 3-3" />
							</svg>
						</button>
					{/if}
					{#if railSlot.content}{@render railSlot.content()}{/if}
					<!-- the sidebar footer: the build note, bottom-right — work in progress + version -->
					<p class="rail-col-footer">
						work in progress · <span class="ui-mono">v{appVersion}</span>
					</p>
				</aside>
			</div>
		</div>
	</div>
	<!-- The reopen modal: the person closed the app, the server kept working — ask once on the
	   next boot whether to keep the in-flight clusters running or stop them. It renders itself
	   nothing when there is nothing in flight. -->
	<InflightModal />
{:else}
	<PairingGate probe={conn} {pairing} onpair={pair} onrecheck={() => tracker.probeNow()} />
{/if}

<style>
	/* ——— THE content gutter ———
	   Managed here, by the shell, as the content container's default: equal on both sides
	   (--content-gutter). The app header and <main> share it, so every page's column is symmetric
	   and nothing per-page may pad the content column sideways. Narrow screens fall back to the
	   16px compact gutter. */
	.content-pane {
		--content-gutter: var(--sp-7);
	}

	.app-header,
	main {
		padding-left: var(--content-gutter);
		padding-right: var(--content-gutter);
	}

	@media (max-width: 860px) {
		.content-pane {
			--content-gutter: var(--sp-4);
		}
	}
</style>
