<script lang="ts">
	import { onMount } from 'svelte';

	// Light / dark / system — Midday's two registers behind one control. Light is the default;
	// the choice persists in localStorage ('monster.theme') and app.html applies it before first
	// paint. System follows the OS and re-resolves live when the OS flips.

	type Theme = 'light' | 'dark' | 'system';
	const KEY = 'monster.theme';
	const CYCLE: Theme[] = ['light', 'dark', 'system'];

	/** `compact`: icon only — the rail's foot. */
	let { compact = false }: { compact?: boolean } = $props();

	let theme = $state<Theme>('light');
	// The server cannot know the mode; the label and the icon stay hidden until the attribute — the
	// single source of truth — has been read, so they can never disagree with the mode on screen.
	let mounted = $state(false);

	// Read the attribute on mount AND whenever it changes from anywhere (another tab, the Doorway on
	// the same origin).
	onMount(() => {
		const read = () => {
			const t = document.documentElement.getAttribute('data-theme');
			theme = t === 'dark' || t === 'system' ? t : 'light';
		};
		read();
		mounted = true;
		const observer = new MutationObserver(read);
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		window.addEventListener('storage', read);
		return () => {
			observer.disconnect();
			window.removeEventListener('storage', read);
		};
	});

	function apply(next: Theme) {
		theme = next;
		try {
			localStorage.setItem(KEY, next);
		} catch {
			/* private mode — the attribute still applies for this page */
		}
		document.documentElement.setAttribute('data-theme', next);
	}

	// Reflect the OS while in system mode.
	$effect(() => {
		if (theme !== 'system' || !('matchMedia' in window)) return;
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => document.documentElement.setAttribute('data-theme', 'system');
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	const LABEL: Record<Theme, string> = { light: 'Light', dark: 'Dark', system: 'System' };
	const NEXT: Record<Theme, string> = { light: 'Switch to dark', dark: 'Follow system', system: 'Switch to light' };

	// Resolve the effective scheme for the icon (system = whatever the OS says).
	const effective = $derived(
		theme === 'system' && 'matchMedia' in window && window.matchMedia('(prefers-color-scheme: dark)').matches
			? 'dark'
			: theme === 'system'
				? 'light'
				: theme
	);
</script>

<button
	type="button"
	class="theme-toggle"
	class:compact
	class:is-pending={!mounted}
	onclick={() => apply(CYCLE[(CYCLE.indexOf(theme) + 1) % CYCLE.length])}
	title={NEXT[theme]}
	aria-label={NEXT[theme]}
	data-effective={effective}
>
	{#if effective === 'dark'}
		<svg
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
		</svg>
	{:else if theme === 'system'}
		<svg
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<rect width="20" height="14" x="2" y="3" rx="2" />
			<line x1="8" x2="16" y1="21" y2="21" />
			<line x1="12" x2="12" y1="17" y2="21" />
		</svg>
	{:else}
		<svg
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="4" />
			<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
		</svg>
	{/if}
	{#if !compact}<span class="theme-label">{LABEL[theme]}</span>{/if}
</button>

<style>
	/* the nav toggle is the one 28px control: icon + label, bordered like a small chip */
	.theme-toggle {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 28px;
		margin-left: 2px;
		padding: 0 8px;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius, 6px);
		background: transparent;
		color: hsl(var(--muted-foreground));
		font: 500 12px/1 var(--font-sans, inherit);
		cursor: pointer;
		transition:
			background-color 0.15s,
			color 0.15s;
	}
	.theme-toggle:hover {
		background: hsl(var(--accent));
		color: hsl(var(--foreground));
	}
	.theme-toggle:focus-visible {
		outline: 2px solid hsl(var(--ring));
		outline-offset: 2px;
	}
	.theme-toggle svg {
		flex: none;
	}
	.theme-toggle.is-pending > * {
		visibility: hidden;
	}
	.theme-label {
		white-space: nowrap;
	}
	@media (max-width: 640px) {
		.theme-label {
			display: none;
		}
		.theme-toggle {
			width: 28px;
			justify-content: center;
			padding: 0;
		}
	}
</style>
