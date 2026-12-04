<script lang="ts">
	import '../app.css';
	import { base, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '$lib/client/api';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import type { BoardCounts } from '$lib/types';

	let { children }: { children: import('svelte').Snippet } = $props();

	const ZERO: BoardCounts = {
		captured: 0,
		classifying: 0,
		queued: 0,
		running: 0,
		review: 0,
		done: 0,
		failed: 0,
		dropped: 0,
		total: 0,
		unread: 0
	};

	// The rail badge is the mailbox's: every unread item that is not closed (ADR-0010).
	let counts = $state<BoardCounts>({ ...ZERO });
	const unread = $derived(counts.unread);

	// Which nav item is the page we are on (without the base path, and without any query).
	const path = $derived(page.url.pathname.slice(base.length) || '/');
	const current = $derived(
		path === '/'
			? '/'
			: path === '/inbox/new'
				? '/inbox/new'
				: path === '/inbox'
					? '/inbox'
					: path === '/settings'
						? '/settings'
						: null
	);

	// The badge follows the board; pages surface their own errors, this one just goes stale.
	onMount(() => {
		let alive = true;
		const refresh = async () => {
			try {
				const c = await api.board({ pair: false });
				if (alive) counts = c;
			} catch {
				/* shown by the page that owns the data */
			}
		};
		void refresh();
		const t = setInterval(refresh, 3000);
		return () => {
			alive = false;
			clearInterval(t);
		};
	});
</script>

<svelte:head>
	<title>monster.work</title>
</svelte:head>

<div class="shell">
	<!-- The Midday shell: a left icon rail (mark, the four places, the toggle at the foot) beside a
	     full-bleed canvas. Every destination is an icon with a tooltip; the inbox carries its unread
	     count as a small square. -->
	<aside class="rail-shell" aria-label="Primary">
		<a class="rail-mark" href={resolve('/')} aria-label="monster.work — conductor" title="monster.work">
			<span class="rail-mark-glyph" aria-hidden="true">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
					<path d="M4 17V7l4 6 4-6 4 6 4-6v10" />
				</svg>
			</span>
		</a>
		<nav class="rail-nav">
			<a class="rail-item" href={resolve('/')} aria-current={current === '/' ? 'page' : undefined} aria-label="Conductor" data-tip="Conductor">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9" /><path d="M12 8v4l2.5 2.5" /></svg>
			</a>
			<a class="rail-item" href={resolve('/inbox')} aria-current={current === '/inbox' ? 'page' : undefined} aria-label="Inbox{unread > 0 ? `, ${unread} unread` : ''}" data-tip="Inbox">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4z" /><path d="M4 13h4l2 3h4l2-3h4" /></svg>
				{#if unread > 0}<span class="rail-badge ui-num" aria-hidden="true">{unread}</span>{/if}
			</a>
			<a class="rail-item" href={resolve('/inbox/new')} aria-current={current === '/inbox/new' ? 'page' : undefined} aria-label="New item" data-tip="New item">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
			</a>
			<a class="rail-item" href={resolve('/settings')} aria-current={current === '/settings' ? 'page' : undefined} aria-label="Settings" data-tip="Settings">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
			</a>
		</nav>
		<div class="rail-foot">
			<ThemeToggle compact />
		</div>
	</aside>
	<main>
		{@render children()}
	</main>
</div>
