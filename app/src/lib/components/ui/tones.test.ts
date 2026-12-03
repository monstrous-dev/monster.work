import { describe, expect, it } from 'vitest';
import { ITEM_EVENT_KINDS, RUN_STATUSES, STATUSES } from '$lib/types';
import { eventTone, statusBadge } from './tones';

describe('status tones', () => {
	it('gives every work-item status, and every run status, an explicit badge', () => {
		for (const status of STATUSES) {
			const spec = statusBadge(status);
			expect(spec.variant, status).toBeOneOf(['tag', 'default']);
			// every tag badge carries a dot — except a closed item, which is deliberately quiet
			if (spec.variant === 'tag' && status !== 'dropped') expect(spec.tone, status).not.toBeNull();
		}
		expect(statusBadge('dropped')).toEqual({ variant: 'tag', tone: null });
		for (const status of RUN_STATUSES) expect(statusBadge(status), status).not.toEqual(statusBadge('unknown'));
		expect(statusBadge('review')).toEqual({ variant: 'tag', tone: 'warn' });
	});

	it('reads a live run as the active, solid badge and a verdict by its dot', () => {
		expect(statusBadge('running')).toEqual({ variant: 'default', tone: null });
		expect(statusBadge('done').tone).toBe('ok');
		expect(statusBadge('review').tone).toBe('warn');
		expect(statusBadge('failed').tone).toBe('danger');
	});

	it('reads an unknown status as neutral instead of throwing', () => {
		expect(statusBadge('something-new')).toEqual({ variant: 'tag', tone: 'neutral' });
	});
});

describe('event tones', () => {
	it('covers every milestone kind the feed can carry', () => {
		for (const kind of ITEM_EVENT_KINDS) expect(eventTone(kind), kind).toBeOneOf(['ok', 'warn', 'danger', 'neutral']);
		expect(eventTone('passed')).toBe('ok');
		expect(eventTone('failed')).toBe('danger');
		expect(eventTone('awaiting-approval')).toBe('warn');
		expect(eventTone('note')).toBe('neutral');
		expect(eventTone('unknown')).toBe('neutral');
	});
});
