// ——— Browser-tab presence (the webapp signals it is open) ———
//
// The Inbox UI polls /api/inbox every 3 s while its tab is visible, and every UI fetch carries
// the `x-monster-ui` header (the webapp's own client adds it; a pi session or curl never does).
// The server records the last such poll and /api/presence answers whether a tab is alive: a
// poll within the window means "open in a browser and looking at it". Module state on purpose —
// one monster.work process, one browser signal; tests reset it.

/** A poll older than this no longer counts as an open tab. */
export const PRESENCE_WINDOW_MS = 10_000;

let lastUiPollAt = 0;

export function markUiPoll(now = Date.now()): void {
	if (now > lastUiPollAt) lastUiPollAt = now;
}

export function uiPresence(now = Date.now(), windowMs = PRESENCE_WINDOW_MS) {
	const ageMs = lastUiPollAt ? now - lastUiPollAt : null;
	return { uiOpen: ageMs !== null && ageMs >= 0 && ageMs <= windowMs, lastUiPollAt: lastUiPollAt || null, ageMs };
}

export function resetPresenceForTests(): void {
	lastUiPollAt = 0;
}
