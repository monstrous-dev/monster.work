import { describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY } from '$lib/client/api';
import { DEFAULT_APP_ORIGIN, stripFragment, takeHandoffToken, tokenFromHash, webAppUrl } from '$lib/client/pair';

// One-click pairing (gauntlet r5, 1a): the hosted SPA takes its token out of the URL fragment.

describe('tokenFromHash — the fragment a pairing link carries', () => {
	it('reads #token=<value>', () => {
		expect(tokenFromHash('#token=9f1c2d3e-4a5b-6c7d-8e9f-0a1b2c3d4e5f')).toBe('9f1c2d3e-4a5b-6c7d-8e9f-0a1b2c3d4e5f');
	});

	it('also reads #pair=<value>', () => {
		expect(tokenFromHash('#pair=abc')).toBe('abc');
	});

	it('is null without a fragment', () => {
		expect(tokenFromHash('')).toBeNull();
	});

	it('is null for a bare or unrelated fragment', () => {
		expect(tokenFromHash('#')).toBeNull();
		expect(tokenFromHash('#/settings')).toBeNull();
		expect(tokenFromHash('#from=settings')).toBeNull();
	});

	it('is null when malformed: a key without a value, an empty or whitespace value', () => {
		expect(tokenFromHash('#token')).toBeNull();
		expect(tokenFromHash('#token=')).toBeNull();
		expect(tokenFromHash('#token=%20%20')).toBeNull();
		expect(tokenFromHash('#pair=&from=x')).toBeNull();
	});

	it('is null for anything that is not a fragment', () => {
		// a query string is server-visible and must never be taken for the handoff
		expect(tokenFromHash('?token=abc')).toBeNull();
		expect(tokenFromHash('token=abc')).toBeNull();
	});

	it('ignores extra parameters and decodes the value', () => {
		expect(tokenFromHash('#token=abc&from=settings')).toBe('abc');
		expect(tokenFromHash('#from=settings&pair=abc')).toBe('abc');
		expect(tokenFromHash('#token=a%2Bb%3Dc')).toBe('a+b=c');
	});

	it('prefers token over pair, whichever comes first', () => {
		expect(tokenFromHash('#token=one&pair=two')).toBe('one');
		expect(tokenFromHash('#pair=two&token=one')).toBe('one');
	});
});

describe('takeHandoffToken — store, then take it out of the address bar', () => {
	const memory = () => {
		const data = new Map<string, string>();
		return { setItem: vi.fn((k: string, v: string) => void data.set(k, v)), data };
	};

	it('stores the token under TOKEN_STORAGE_KEY, strips the fragment, and returns it', () => {
		const store = memory();
		const strip = vi.fn();
		const got = takeHandoffToken({ hash: '#token=abc&from=settings', pathname: '/', search: '' }, store, strip);
		expect(got).toBe('abc');
		expect(store.setItem).toHaveBeenCalledWith(TOKEN_STORAGE_KEY, 'abc');
		expect(store.data.get(TOKEN_STORAGE_KEY)).toBe('abc');
		expect(strip).toHaveBeenCalledTimes(1);
	});

	it('does nothing without a token — neither stores nor strips', () => {
		const store = memory();
		const strip = vi.fn();
		expect(takeHandoffToken({ hash: '', pathname: '/settings', search: '?tab=connection' }, store, strip)).toBeNull();
		expect(takeHandoffToken({ hash: '#token=', pathname: '/', search: '' }, store, strip)).toBeNull();
		expect(store.setItem).not.toHaveBeenCalled();
		expect(strip).not.toHaveBeenCalled();
	});

	it('leaves the URL alone when storage refuses — the token stays readable in the address bar', () => {
		const store = {
			setItem: vi.fn(() => {
				throw new Error('QuotaExceededError');
			})
		};
		const strip = vi.fn();
		expect(takeHandoffToken({ hash: '#token=abc', pathname: '/', search: '' }, store, strip)).toBeNull();
		expect(strip).not.toHaveBeenCalled();
	});
});

describe('stripFragment — the token leaves the address bar, the history entry stays', () => {
	it('rewrites the URL to path + query and hands back the SAME state object — never null', () => {
		const state = { 'sveltekit:history': 1733316000000, 'sveltekit:navigation': 1733316000000 };
		const replaceState = vi.fn();
		stripFragment({ state, replaceState }, { pathname: '/', search: '' });
		expect(replaceState).toHaveBeenCalledTimes(1);
		expect(replaceState.mock.calls[0][0]).toBe(state);
		expect(replaceState.mock.calls[0].slice(1)).toEqual(['', '/']);
	});

	it('keeps the query, drops only the fragment', () => {
		const replaceState = vi.fn();
		stripFragment({ state: null, replaceState }, { pathname: '/inbox', search: '?tab=open' });
		expect(replaceState.mock.calls[0].slice(1)).toEqual(['', '/inbox?tab=open']);
	});
});

describe('webAppUrl — what "Open the web app" opens', () => {
	it('puts the token in the fragment, encoded', () => {
		expect(webAppUrl('https://app.monster.work', 'a b/c')).toBe('https://app.monster.work/#token=a%20b%2Fc');
	});

	it('never doubles the slash, and falls back to the shipped origin', () => {
		expect(webAppUrl('https://app.monster.work/', 'abc')).toBe('https://app.monster.work/#token=abc');
		expect(webAppUrl(null, 'abc')).toBe(`${DEFAULT_APP_ORIGIN}/#token=abc`);
	});
});
