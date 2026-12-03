/** "just now", "3 min ago", "2 h ago", else the ISO date — list and header timestamps. */
export function timeAgo(iso: string, now = Date.now()): string {
	const ms = now - Date.parse(iso);
	if (!Number.isFinite(ms)) return iso;
	if (ms < 45_000) return 'just now';
	const min = Math.round(ms / 60_000);
	if (min < 60) return `${min} min ago`;
	const h = Math.round(ms / 3_600_000);
	if (h < 24) return `${h} h ago`;
	const d = Math.round(ms / 86_400_000);
	if (d < 14) return `${d} d ago`;
	return iso.slice(0, 10);
}

/** "41s", "12m 30s", "1h 05m" — run durations; null and unfinished values read as "—". */
export function fmtDuration(fromIso: string | null, toIso: string | null): string {
	if (!fromIso || !toIso) return '—';
	const ms = Date.parse(toIso) - Date.parse(fromIso);
	if (!Number.isFinite(ms) || ms < 0) return '—';
	const s = Math.round(ms / 1_000);
	const h = Math.floor(s / 3_600);
	const m = Math.floor((s % 3_600) / 60);
	const sec = s % 60;
	if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
	if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
	return `${sec}s`;
}
