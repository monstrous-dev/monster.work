import { afterEach, describe, expect, it } from 'vitest';
import { markUiPoll, PRESENCE_WINDOW_MS, resetPresenceForTests, uiPresence } from './presence';

// ——— Presence: is the webapp open? ———

afterEach(() => resetPresenceForTests());

describe('uiPresence', () => {
	it('closed until a tagged poll, then open for ten seconds', () => {
		expect(uiPresence(50_000)).toEqual({ uiOpen: false, lastUiPollAt: null, ageMs: null });
		markUiPoll(50_000);
		expect(uiPresence(50_000 + PRESENCE_WINDOW_MS - 1)).toMatchObject({ uiOpen: true, ageMs: PRESENCE_WINDOW_MS - 1 });
		expect(uiPresence(50_000 + PRESENCE_WINDOW_MS + 1)).toMatchObject({ uiOpen: false });
	});

	it('only moves forward — a late poll never turns the clock back', () => {
		markUiPoll(90_000);
		markUiPoll(10_000);
		expect(uiPresence(90_500)).toMatchObject({ uiOpen: true, lastUiPollAt: 90_000 });
	});
});
