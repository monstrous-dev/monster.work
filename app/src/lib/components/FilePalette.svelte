<script lang="ts">
	import { api, type DirEntryPayload, type FileHit } from '$lib/client/api';

	// The @ panel: the composer's file picker. Search mode (default) fuzzy-searches the
	// workspace as the @query is typed; explorer mode lists directories — click through, also
	// outside the workspace, and typing narrows the visible entries. A pick hands an absolute
	// path back to the composer, which attaches it as context and strips the @fragment.
	//
	// The whole @ state machine lives HERE, wired to native input/keydown/click listeners on
	// the composer's textarea — never to Svelte's bind:value copy of the text. Reason (found
	// live): the browser can deliver the inserted character in a task AFTER the keydown, so a
	// parent effect that validates "@ + query" from the bound text flushes too early and closes
	// the panel before the query ever exists. Native listeners see the real element, always.

	let {
		root,
		roots = [],
		onpick,
		onclose
	}: {
		/** The workspace root the panel searches by default; null asks for a root first. */
		root: string | null;
		/** Pickable roots (registered projects) when the surface has no single workspace. */
		roots?: Array<{ name: string; path: string }>;
		onpick: (file: { abs: string; name: string; path: string }) => void;
		onclose: () => void;
	} = $props();

	type Mode = 'search' | 'explore' | 'rootless';

	let open = $state(false);
	/** The composer's textarea, handed over by openAt — the @ state machine reads it directly. */
	let ta: HTMLTextAreaElement | null = null;
	/** Caret position just after the opening @; the query runs from here to the caret. */
	let atIdx = 0;
	let query = $state('');

	let mode = $state<Mode>('search');
	let activeRoot = $state<string | null>(null);
	let hits = $state<FileHit[]>([]);
	let searching = $state(false);
	let searchError = $state<string | null>(null);
	let sel = $state(0);

	// ——— explorer state ———
	let dir = $state<string | null>(null);
	let entries = $state<DirEntryPayload[]>([]);
	let dirLoading = $state(false);
	let dirError = $state<string | null>(null);

	/** Which workspace label the header shows: the workspace name, or where the explorer wandered. */
	const rootName = $derived(activeRoot ? (activeRoot.split(/[\\/]/).filter(Boolean).pop() ?? activeRoot) : 'pick a workspace');
	const insideWorkspace = $derived(
		!!dir && !!activeRoot && (dir === activeRoot || dir.startsWith(activeRoot.replace(/[\\/]+$/, '') + '/') || dir.startsWith(activeRoot.replace(/[\\/]+$/, '') + '\\'))
	);

	/** Explorer filter: the query narrows the visible entries of the current directory. */
	const visibleEntries = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return entries;
		return entries.filter((e) => e.name.toLowerCase().includes(q));
	});

	/** What the keyboard operates on: search hits, filtered explorer entries, or root picks. */
	const choices = $derived.by(() => {
		if (mode === 'search') return hits;
		if (mode === 'explore') return visibleEntries;
		return roots;
	});

	// ——— opening, syncing, closing ———

	/** The composer calls this on an '@' keydown: the panel takes over from the caret. */
	export function openAt(el: HTMLTextAreaElement | null): void {
		if (!el) return;
		ta = el;
		atIdx = (el.selectionStart ?? el.value.length) + 1;
		open = true;
		query = '';
		sel = 0;
		listen(true);
	}

	function listen(on: boolean): void {
		if (!ta) return;
		if (on) {
			ta.addEventListener('input', sync);
			ta.addEventListener('keydown', sync);
			ta.addEventListener('click', sync);
		} else {
			ta.removeEventListener('input', sync);
			ta.removeEventListener('keydown', sync);
			ta.removeEventListener('click', sync);
		}
	}

	/** Re-derive the query from the real element; any drift closes the panel. */
	function sync(): void {
		if (!open || !ta) return;
		const caret = ta.selectionStart ?? ta.value.length;
		if (atIdx < 1 || caret < atIdx || ta.value[atIdx - 1] !== '@') return close();
		const q = ta.value.slice(atIdx, caret);
		if (/\s/.test(q)) return close();
		query = q;
	}

	function close(): void {
		if (!open) return;
		listen(false);
		open = false;
		ta = null;
		onclose();
	}

	/** Remove the @fragment (the @ through the query) and keep the caret honest. */
	function stripFragment(): void {
		if (!ta) return;
		const end = Math.min(atIdx + query.length, ta.value.length);
		const before = ta.value.slice(0, Math.max(atIdx - 1, 0));
		const after = ta.value.slice(end);
		const caret = before.length;
		ta.value = before + after;
		ta.setSelectionRange(caret, caret);
		// bind:value never saw the direct write — push the new text through the input event
		ta.dispatchEvent(new Event('input', { bubbles: true }));
	}

	$effect(() => {
		if (open) {
			activeRoot = root;
			mode = root ? 'search' : 'rootless';
		}
	});

	// ——— search-mode fetch: debounced per keystroke, aborted per supersede ———
	$effect(() => {
		if (!open || mode !== 'search' || !activeRoot) return;
		void query;
		const controller = new AbortController();
		const timer = setTimeout(
			() => {
				searching = true;
				searchError = null;
				api
					.searchFiles(activeRoot as string, query, { signal: controller.signal })
					.then((r) => {
						hits = r.hits;
						sel = 0;
					})
					.catch((e) => {
						if (controller.signal.aborted) return;
						searchError = e instanceof Error ? e.message : String(e);
						hits = [];
					})
					.finally(() => {
						if (!controller.signal.aborted) searching = false;
					});
			},
			query ? 120 : 0
		);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	});

	// ——— explorer listing per directory ———
	function listDir(path: string): void {
		dir = path;
		dirLoading = true;
		dirError = null;
		api
			.listFiles(path)
			.then((r) => {
				entries = r.entries;
				sel = 0;
			})
			.catch((e) => {
				dirError = e instanceof Error ? e.message : String(e);
				entries = [];
			})
			.finally(() => (dirLoading = false));
	}

	function enterExplorer(start?: string): void {
		mode = 'explore';
		listDir(start ?? activeRoot ?? 'C:\\');
	}

	function upDir(): void {
		if (!dir) return;
		const norm = dir.replace(/[\\/]+$/, '');
		const idx = Math.max(norm.lastIndexOf('\\'), norm.lastIndexOf('/'));
		if (idx <= 0) {
			listDir(dir); // at a drive root already — nothing above
			return;
		}
		listDir(norm.slice(0, idx));
	}

	function openRoots(): void {
		mode = 'rootless';
	}

	function useRoot(path: string): void {
		activeRoot = path;
		mode = 'search';
		hits = [];
		sel = 0;
	}

	function breadcrumb(path: string): Array<{ label: string; path: string }> {
		// Windows-aware split: "E:\monster.work\app" → [E:\, monster.work, app]; "/srv/x" → [/srv, x]
		const sep = path.includes('\\') ? '\\' : '/';
		const parts = path.split(/[\\/]/).filter(Boolean);
		const rooted = path.startsWith('/');
		const drive = /^[A-Za-z]:/.test(path);
		const crumbs: Array<{ label: string; path: string }> = [];
		parts.forEach((part, i) => {
			const joined =
				i === 0
					? drive
						? part + sep
						: rooted
							? sep + part
							: part
					: crumbs[i - 1].path.replace(/[\\/]+$/, '') + sep + part;
			crumbs.push({ label: part, path: joined });
		});
		return crumbs;
	}

	// ——— keyboard: the composer delegates arrows/enter/tab/esc here while open ———
	export function handleKey(e: KeyboardEvent): boolean {
		if (!open) return false;
		if (e.key === 'Escape') {
			e.preventDefault();
			close();
			return true;
		}
		const list = choices;
		if (list.length === 0) return false;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			sel = (sel + 1) % list.length;
			return true;
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			sel = (sel - 1 + list.length) % list.length;
			return true;
		}
		if (e.key === 'Enter' || e.key === 'Tab') {
			e.preventDefault();
			pickAt(Math.min(sel, list.length - 1));
			return true;
		}
		return false;
	}

	function pickAt(i: number): void {
		if (mode === 'rootless') {
			const r = roots[i];
			if (r) useRoot(r.path);
			return;
		}
		if (mode === 'search') {
			const hit = hits[i];
			if (hit) {
				stripFragment();
				onpick({ abs: hit.abs, name: hit.name, path: hit.path });
				close();
			}
			return;
		}
		const entry = visibleEntries[i];
		if (!entry || !dir) return;
		if (entry.kind === 'dir') {
			listDir(dir.replace(/[\\/]+$/, '') + (dir.includes('/') ? '/' : '\\') + entry.name);
		} else {
			stripFragment();
			onpick({
				abs: dir.replace(/[\\/]+$/, '') + (dir.includes('/') ? '/' : '\\') + entry.name,
				name: entry.name,
				path: entry.name
			});
			close();
		}
	}

	$effect(() => {
		if (sel >= choices.length) sel = 0;
	});

	// keep the selected row in view (the palette scrolls, the composer keeps focus)
	let listEl: HTMLDivElement | null = $state(null);
	$effect(() => {
		void sel;
		void open;
		listEl?.querySelector('.fp-row.is-sel')?.scrollIntoView({ block: 'nearest' });
	});
</script>

{#if open}
	<div
		class="fp"
		role="dialog"
		aria-label="Attach files"
	>
		<div class="fp-head">
			{#if mode === 'rootless'}
				<span class="fp-title">Attach files from</span>
			{:else if mode === 'search'}
				<button class="fp-crumb" type="button" onclick={openRoots} title="Change workspace">{rootName}</button>
				<span class="fp-hint">fuzzy search in this workspace</span>
				<button class="fp-mode" type="button" onclick={() => enterExplorer()} title="Browse folders, also outside the workspace">
					browse…
				</button>
			{:else}
				<button class="fp-mode" type="button" onclick={() => (mode = 'search')} disabled={!activeRoot} title="Back to workspace search">
					search
				</button>
				<nav class="fp-crumbs" aria-label="Current folder">
					{#if dir}
						{#each breadcrumb(dir) as crumb, i (crumb.path)}
							{#if i > 0}<span class="fp-sep">›</span>{/if}
							<button class="fp-crumb" type="button" onclick={() => listDir(crumb.path)} title={crumb.path}>
								{crumb.label}
							</button>
						{/each}
					{/if}
				</nav>
				<button class="fp-mode" type="button" onclick={upDir} disabled={!dir} title="Up one folder">↑</button>
				{#if activeRoot}
					<button class="fp-mode" type="button" onclick={() => activeRoot && enterExplorer(activeRoot)} title="Back to the workspace root">
						{rootName}
					</button>
				{/if}
				{#if dir && !insideWorkspace}
					<span class="fp-outside">outside workspace</span>
				{/if}
			{/if}
		</div>

		{#if mode === 'rootless'}
			<div class="fp-list" bind:this={listEl}>
				{#if roots.length === 0}
					<p class="fp-empty">No projects registered yet — register one on /projects first.</p>
				{/if}
				{#each roots as r, i (r.path)}
					<button
						class="fp-row"
						class:is-sel={i === sel}
						type="button"
						role="option"
						aria-selected={i === sel}
						onclick={() => useRoot(r.path)}
						onmouseenter={() => (sel = i)}
					>
						<span class="fp-name">{r.name}</span>
						<span class="fp-sub mono">{r.path}</span>
					</button>
				{/each}
			</div>
		{:else if mode === 'search'}
			<div class="fp-list" bind:this={listEl}>
				{#if searchError}
					<p class="fp-empty">{searchError}</p>
				{:else if searching && hits.length === 0}
					<p class="fp-empty">searching…</p>
				{:else if hits.length === 0}
					<p class="fp-empty">{query ? `No file matches “${query}”.` : 'Type to search the workspace, or switch to browse…'}</p>
				{/if}
				{#each hits as hit, i (hit.abs)}
					<button
						class="fp-row"
						class:is-sel={i === sel}
						type="button"
						role="option"
						aria-selected={i === sel}
						onclick={() => pickAt(i)}
						onmouseenter={() => (sel = i)}
					>
						<span class="fp-name">{hit.name}</span>
						<span class="fp-sub mono">{hit.dir || hit.path}</span>
					</button>
				{/each}
			</div>
		{:else}
			<div class="fp-list" bind:this={listEl}>
				{#if dirError}
					<p class="fp-empty">{dirError}</p>
				{:else if dirLoading}
					<p class="fp-empty">loading…</p>
				{:else if visibleEntries.length === 0}
					<p class="fp-empty">{query ? `Nothing here matches “${query}”.` : 'Empty folder.'}</p>
				{/if}
				{#each visibleEntries as entry, i (entry.name)}
					<button
						class="fp-row"
						class:is-sel={i === sel}
						type="button"
						role="option"
						aria-selected={i === sel}
						onclick={() => pickAt(i)}
						onmouseenter={() => (sel = i)}
					>
						<span class="fp-name">
							{#if entry.kind === 'dir'}
								<span class="fp-kind">▸</span>
							{:else}
								<span class="fp-kind">·</span>
							{/if}
							{entry.name}
						</span>
						{#if entry.kind === 'file' && entry.size !== null}
							<span class="fp-sub">{entry.size > 1024 ? `${Math.round(entry.size / 1024)} KB` : `${entry.size} B`}</span>
						{/if}
					</button>
				{/each}
			</div>
		{/if}

		<div class="fp-foot">
			<span>↑↓ choose · Enter attach · Esc close</span>
			{#if mode === 'explore'}
				<span>typing filters this folder · search stays in the workspace</span>
			{/if}
		</div>
	</div>
{/if}

<style>
	/* Same canvas grammar as the / command palette: floats above the composer, hairline border,
	   one shadow, rows that light up as the arrows move. */
	.fp {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(100% + 6px);
		display: flex;
		flex-direction: column;
		background: hsl(var(--card));
		border: 1px solid hsl(var(--border));
		border-radius: 10px;
		box-shadow: 0 8px 24px hsl(240 6% 10% / 0.14);
		z-index: 40;
		overflow: hidden;
	}
	.fp-head {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 8px;
		border-bottom: 1px solid hsl(var(--border));
		font-size: 12px;
		min-height: 30px;
		flex-wrap: wrap;
	}
	.fp-title {
		color: hsl(var(--muted-foreground));
		padding-left: 2px;
	}
	.fp-crumbs {
		display: flex;
		align-items: center;
		gap: 2px;
		overflow: hidden;
		min-width: 0;
		flex: 1;
	}
	.fp-crumb,
	.fp-mode {
		border: 1px solid transparent;
		background: none;
		padding: 2px 6px;
		border-radius: 6px;
		font-size: 12px;
		font-family: var(--font-mono, ui-monospace, monospace);
		color: hsl(var(--foreground));
		cursor: pointer;
		white-space: nowrap;
	}
	.fp-crumb:hover,
	.fp-mode:hover:not(:disabled) {
		background: hsl(var(--accent));
	}
	.fp-mode:disabled {
		color: hsl(var(--muted-foreground));
		cursor: default;
	}
	.fp-sep {
		color: hsl(var(--muted-foreground));
	}
	.fp-hint {
		color: hsl(var(--muted-foreground));
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		flex: 1;
	}
	.fp-outside {
		color: hsl(var(--muted-foreground));
		font-size: 11px;
		border: 1px solid hsl(var(--border));
		border-radius: 6px;
		padding: 1px 6px;
	}
	.fp-list {
		max-height: 280px;
		overflow-y: auto;
		padding: 4px;
		display: flex;
		flex-direction: column;
	}
	.fp-row {
		display: flex;
		align-items: baseline;
		gap: 8px;
		width: 100%;
		text-align: left;
		border: none;
		background: none;
		padding: 5px 8px;
		border-radius: 7px;
		cursor: pointer;
		font-size: 13px;
		color: hsl(var(--foreground));
	}
	.fp-row.is-sel {
		background: hsl(var(--accent));
	}
	.fp-name {
		flex: none;
		max-width: 60%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.fp-kind {
		display: inline-block;
		width: 12px;
		color: hsl(var(--muted-foreground));
	}
	.fp-sub {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: hsl(var(--muted-foreground));
		font-size: 11.5px;
	}
	.mono {
		font-family: var(--font-mono, ui-monospace, monospace);
	}
	.fp-empty {
		margin: 0;
		padding: 10px 8px;
		color: hsl(var(--muted-foreground));
		font-size: 12.5px;
	}
	.fp-foot {
		display: flex;
		gap: 12px;
		padding: 5px 10px;
		border-top: 1px solid hsl(var(--border));
		color: hsl(var(--muted-foreground));
		font-size: 11px;
	}
</style>
