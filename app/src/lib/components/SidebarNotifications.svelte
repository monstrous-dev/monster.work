<script lang="ts">
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { api } from '$lib/client/api';
	import { timeAgo } from '$lib/client/format';
	import type { AppNotification, SfeJobInfo } from '$lib/types';

	// The app header's notification tray: the bell sits in the header's action group (data.monster's
	// app header) and its panel drops from it. Background SFE scans finish unseen and leave a
	// notification here; a new one raises a toast beside the rail and bumps the bell badge; opening
	// the tray marks everything read. On a new notification the current page's data is refreshed,
	// so project map counts update without a click.

	let notifications = $state<AppNotification[]>([]);
	let unread = $state(0);
	let jobs = $state<SfeJobInfo[]>([]);
	let open = $state(false);
	let bellEl = $state<HTMLButtonElement | null>(null);
	let toast = $state<AppNotification | null>(null);
	let toastTimer: ReturnType<typeof setTimeout> | null = null;
	let seenId = 0;
	let loaded = false;

	const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

	// The open panel and the toast portal to <body>: the app header's backdrop-filter makes it a
	// stacking context, so a z-index kept inside it would be trapped beneath the page's positioned
	// content — the board's live-run cards painted over the open tray. At the root, the tray's
	// z-index (80) sits above every page surface (hover lifts 50, rail tips 60, update toast 70)
	// and still below the modal overlay and dialog, which the shell keeps at 90/91.
	function portal(node: HTMLElement, anchored: boolean) {
		document.body.appendChild(node);
		const place = () => {
			const bell = bellEl;
			if (!bell) return;
			const r = bell.getBoundingClientRect();
			node.style.top = `${Math.round(r.bottom + 8)}px`;
			node.style.right = `${Math.max(0, Math.round(window.innerWidth - r.right))}px`;
		};
		if (anchored) {
			place();
			window.addEventListener('resize', place);
			document.addEventListener('scroll', place, true);
		}
		return {
			destroy() {
				if (anchored) {
					window.removeEventListener('resize', place);
					document.removeEventListener('scroll', place, true);
				}
				node.remove();
			}
		};
	}

	function dismissToast() {
		if (toastTimer) clearTimeout(toastTimer);
		toastTimer = null;
		toast = null;
	}

	function showToast(n: AppNotification) {
		toast = n;
		if (toastTimer) clearTimeout(toastTimer);
		toastTimer = setTimeout(() => {
			toast = null;
			toastTimer = null;
		}, 9000);
	}

	async function refresh() {
		if (document.visibilityState === 'hidden') return;
		try {
			const s = await api.notifications({});
			notifications = s.notifications;
			unread = s.unread;
			jobs = s.jobs ?? [];
			const newest = s.notifications[0]?.id ?? 0;
			if (!loaded) {
				loaded = true;
				seenId = newest;
			} else if (newest > seenId) {
				const fresh = s.notifications.filter((n) => n.id > seenId);
				seenId = newest;
				if (fresh.length > 0 && !open) showToast(fresh[0]);
				// A scan finished: the page behind the rail may show stale counts — refresh it.
				void invalidateAll();
			}
		} catch {
			/* the rail simply stays as it was until the server answers */
		}
	}

	onMount(() => {
		void refresh();
		const t = setInterval(refresh, 3000);
		const onVisible = () => {
			if (document.visibilityState === 'visible') void refresh();
		};
		document.addEventListener('visibilitychange', onVisible);
		window.addEventListener('focus', onVisible);
		return () => {
			clearInterval(t);
			if (toastTimer) clearTimeout(toastTimer);
			document.removeEventListener('visibilitychange', onVisible);
			window.removeEventListener('focus', onVisible);
		};
	});

	async function toggle() {
		open = !open;
		if (open && unread > 0) {
			try {
				const r = await api.markNotificationsRead({ all: true });
				notifications = r.notifications;
				unread = r.unread;
			} catch (e) {
				console.warn('[monster.work] mark notifications read failed:', message(e));
			}
		}
	}

	async function markOne(n: AppNotification) {
		if (n.read) return;
		try {
			const r = await api.markNotificationsRead({ id: n.id });
			notifications = r.notifications;
			unread = r.unread;
		} catch {
			/* retry on the next open */
		}
	}
</script>

<div class="rail-notif">
	<button
		class="rail-item notif-bell"
		type="button"
		bind:this={bellEl}
		aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
		aria-haspopup="dialog"
		aria-expanded={open}
		data-tip="Notifications"
		onclick={toggle}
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
			<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
			<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
		</svg>
		{#if unread > 0}<span class="rail-badge ui-num" aria-hidden="true">{unread}</span>{/if}
	</button>

	{#if open}
		<div class="notif-panel" role="dialog" aria-label="Notifications" use:portal={true}>
			<div class="notif-head">
				<span class="kicker">Notifications</span>
				<button type="button" class="notif-x" onclick={() => (open = false)} aria-label="Close notifications">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<path d="M18 6 6 18M6 6l12 12" />
					</svg>
				</button>
			</div>
			{#if jobs.length > 0}
				<ul class="notif-jobs" aria-label="Running scans">
					{#each jobs as j (j.id)}
						<li>
							<span class="ui-mono">SFE scan</span>
							<span class="notif-job-name">{j.projectName}</span>
							<span class="muted">· {j.status}…</span>
						</li>
					{/each}
				</ul>
			{/if}
			{#if notifications.length === 0 && jobs.length === 0}
				<p class="notif-empty">Nothing yet — background SFE scans report here when their map is done.</p>
			{:else if notifications.length > 0}
				<ul class="notif-list">
					{#each notifications as n (n.id)}
						<li class="notif-item" class:is-unread={!n.read}>
							<button
								type="button"
								class="notif-hit"
								onclick={() => markOne(n)}
								title={n.read ? n.title : `${n.title} — click to mark read`}
							>
								<span class="notif-title">{n.title}</span>
								<span class="notif-body">{n.body}</span>
								<span class="notif-time ui-num">{timeAgo(n.createdAt)}</span>
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}

	{#if toast && !open}
		<div class="notif-toast" role="status" aria-live="polite" use:portal={false}>
			<div class="notif-toast-head">
				<span class="kicker">Notifications</span>
				<button type="button" class="notif-x" onclick={dismissToast} aria-label="Dismiss notification">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<path d="M18 6 6 18M6 6l12 12" />
					</svg>
				</button>
			</div>
			<button
				type="button"
				class="notif-toast-body"
				onclick={() => {
					dismissToast();
					open = true;
				}}
			>
				<span class="notif-title">{toast.title}</span>
				<span class="notif-body">{toast.body}</span>
				<span class="notif-time ui-num">{timeAgo(toast.createdAt)}</span>
			</button>
		</div>
	{/if}
</div>

<style>
	.rail-notif {
		position: relative;
	}
	.notif-bell {
		border: 0;
		padding: 0;
		background: transparent;
		font: inherit;
		cursor: pointer;
	}
	.notif-head,
	.notif-toast-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.notif-x {
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: hsl(var(--muted-foreground));
		cursor: pointer;
	}
	.notif-x:hover {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}
	.notif-x svg {
		width: 13px;
		height: 13px;
	}
	.notif-panel,
	.notif-toast {
		z-index: 80;
		padding: 10px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--popover));
		color: hsl(var(--popover-foreground));
		box-shadow: 0 8px 24px hsl(var(--foreground) / 0.12);
	}
	/* the bell lives in the app header now — the panel drops from it, right-aligned.
	   Portaled to <body> (see portal above), so it anchors by the bell's viewport rect and
	   its z-index competes at the root: above every page surface, below the modal shell */
	.notif-panel {
		position: fixed;
		width: min(340px, calc(100vw - 24px));
		max-height: min(60vh, 460px);
		overflow: auto;
	}
	.notif-toast {
		position: fixed;
		left: 64px;
		bottom: 18px;
		width: min(320px, calc(100vw - 88px));
	}
	.notif-jobs {
		list-style: none;
		margin: 8px 0 0;
		padding: 0 0 6px;
		border-bottom: 1px solid hsl(var(--border));
		display: grid;
		gap: 4px;
		font-size: 12px;
	}
	.notif-jobs li {
		display: flex;
		align-items: baseline;
		gap: 6px;
		color: hsl(var(--muted-foreground));
	}
	.notif-jobs .ui-mono {
		color: hsl(var(--foreground));
	}
	.notif-job-name {
		color: hsl(var(--foreground));
	}
	.notif-empty {
		margin: 8px 0 0;
		font-size: 12px;
		line-height: 1.5;
		color: hsl(var(--muted-foreground));
	}
	.notif-list {
		list-style: none;
		margin: 6px 0 0;
		padding: 0;
		display: grid;
		gap: 2px;
	}
	.notif-item {
		border-radius: var(--radius-sm);
	}
	.notif-item.is-unread {
		background: hsl(var(--accent) / 0.6);
	}
	.notif-hit,
	.notif-toast-body {
		display: grid;
		gap: 2px;
		width: 100%;
		padding: 7px 8px;
		border: 0;
		border-radius: var(--radius-sm);
		background: none;
		color: inherit;
		text-align: left;
		cursor: pointer;
		font: inherit;
	}
	.notif-hit:hover,
	.notif-toast-body:hover {
		background: hsl(var(--accent));
	}
	.notif-toast-body {
		padding: 6px 2px 2px;
	}
	.notif-toast-body:hover {
		background: none;
	}
	.notif-title {
		font-size: 12.5px;
		font-weight: 600;
		line-height: 1.35;
	}
	.notif-body {
		font-size: 12px;
		line-height: 1.45;
		color: hsl(var(--muted-foreground));
	}
	.notif-time {
		font-size: 10.5px;
		color: hsl(var(--muted-foreground));
	}
</style>
