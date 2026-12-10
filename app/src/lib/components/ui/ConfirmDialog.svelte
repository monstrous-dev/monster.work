<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';

	// The app's own confirmation dialog (2026-12-10) — the .ui-overlay/.ui-dialog shell the rest of
	// the app uses, instead of the browser's plain confirm() which cannot say what will actually
	// happen. Replaces window.confirm on the surfaces that deserve their own words.

	let {
		open,
		title,
		note,
		confirmLabel = 'Confirm',
		cancelLabel = 'Cancel',
		busy = false,
		onconfirm,
		oncancel
	}: {
		open: boolean;
		title: string;
		/** The one sentence that says what will actually happen — the reason this dialog exists. */
		note: string;
		confirmLabel?: string;
		cancelLabel?: string;
		busy?: boolean;
		onconfirm: () => void;
		oncancel: () => void;
	} = $props();
</script>

{#if open}
	<div class="ui-overlay" role="presentation" onclick={oncancel} aria-hidden="true"></div>
	<div class="ui-dialog confirm-dialog" role="alertdialog" aria-modal="true" aria-label={title}>
		<span class="confirm-kicker">Confirm</span>
		<h2 class="confirm-title">{title}</h2>
		<p class="confirm-note">{note}</p>
		<div class="confirm-actions">
			<Button variant="default" type="button" disabled={busy} onclick={onconfirm}>
				{busy ? 'Working…' : confirmLabel}
			</Button>
			<Button variant="ghost" type="button" disabled={busy} onclick={oncancel}>{cancelLabel}</Button>
		</div>
	</div>
{/if}

<style>
	.confirm-dialog {
		width: min(460px, calc(100vw - 32px));
		display: grid;
		gap: 10px;
	}
	.confirm-kicker {
		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: hsl(var(--muted-foreground));
	}
	.confirm-title {
		margin: 0;
		font-size: 17px;
		font-weight: 600;
	}
	.confirm-note {
		margin: 0;
		font-size: 13px;
		line-height: 1.55;
		color: hsl(var(--muted-foreground));
	}
	.confirm-actions {
		display: flex;
		gap: 8px;
		margin-top: 6px;
	}
</style>
