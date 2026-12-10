<script lang="ts">
	// The lucide icons the work-type pages draw, inline (monster.work's icon convention — no
	// icon dependency): path data straight from @lucide/svelte v1.86, ISC. Chief's GUI used
	// these exact glyphs, so the ported pages keep them.
	import type { Snippet } from 'svelte';

	type IconNode = readonly (readonly ['path' | 'circle' | 'rect' | 'polyline' | 'line', Record<string, string>])[];

	const ICONS: Record<string, IconNode> = {
		workflow: [
			['rect', { width: '8', height: '8', x: '3', y: '3', rx: '2' }],
			['path', { d: 'M7 11v4a2 2 0 0 0 2 2h4' }],
			['rect', { width: '8', height: '8', x: '13', y: '13', rx: '2' }]
		],
		'git-branch': [
			['path', { d: 'M15 6a9 9 0 0 0-9 9V3' }],
			['circle', { cx: '18', cy: '6', r: '3' }],
			['circle', { cx: '6', cy: '18', r: '3' }]
		],
		layers: [
			[
				'path',
				{
					d: 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z'
				}
			],
			['path', { d: 'M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12' }],
			['path', { d: 'M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17' }]
		],
		package: [
			[
				'path',
				{
					d: 'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z'
				}
			],
			['path', { d: 'M12 22V12' }],
			['polyline', { points: '3.29 7 12 12 20.71 7' }],
			['path', { d: 'm7.5 4.27 9 5.15' }]
		],
		check: [['path', { d: 'M20 6 9 17l-5-5' }]],
		x: [
			['path', { d: 'M18 6 6 18' }],
			['path', { d: 'm6 6 12 12' }]
		],
		'triangle-alert': [
			['path', { d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3' }],
			['path', { d: 'M12 9v4' }],
			['path', { d: 'M12 17h.01' }]
		],
		history: [
			['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
			['path', { d: 'M3 3v5h5' }],
			['path', { d: 'M12 7v5l4 2' }]
		],
		'message-square': [
			[
				'path',
				{
					d: 'M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z'
				}
			]
		],
		send: [
			[
				'path',
				{
					d: 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z'
				}
			],
			['path', { d: 'm21.854 2.147-10.94 10.939' }]
		],
		'loader-circle': [['path', { d: 'M21 12a9 9 0 1 1-6.219-8.56' }]],
		// the preview strip's file pills (2026-12-10): lucide.dev file + file-text, play, external-link
		file: [
			['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
			['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }]
		],
		'file-text': [
			['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
			['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
			['path', { d: 'M10 9H8' }],
			['path', { d: 'M16 13H8' }],
			['path', { d: 'M16 17H8' }]
		],
		play: [['path', { d: 'm6 3 14 9-14 9V3z' }]],
		'external-link': [
			['path', { d: 'M15 3h6v6' }],
			['path', { d: 'M10 14 21 3' }],
			['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }]
		]
	};

	let {
		name,
		size = 16,
		strokeWidth = 1.75,
		class: cls,
		children
	}: { name: string; size?: number; strokeWidth?: number; class?: string; children?: Snippet } = $props();

	const nodes = $derived(ICONS[name] ?? []);
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	class={cls}
	aria-hidden="true"
>
	{#each nodes as [tag, attrs], i (i)}
		{#if tag === 'path'}
			<path {...attrs} />
		{:else if tag === 'circle'}
			<circle {...attrs} />
		{:else if tag === 'rect'}
			<rect {...attrs} />
		{:else if tag === 'polyline'}
			<polyline {...attrs} />
		{:else}
			<line {...attrs} />
		{/if}
	{/each}
	{@render children?.()}
</svg>
