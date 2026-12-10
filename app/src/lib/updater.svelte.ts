/**
 * In-app updates (2026-12-10) — the data.monster pattern, adapted to a web + local-server app.
 *
 * data.monster (Tauri) checks a signed installer feed, keeps a persistent toast until the person
 * dismisses it, and installs only when they say so. monster.work has the same two duties on two
 * different halves:
 *
 *  · the HOSTED page (app.monster.work) can never be "updated" by choosing — deploys are automatic.
 *    Its only real fault is running OLDER code than the server it talks to, so it compares its own
 *    build commit with the server's and offers a reload.
 *  · the LOCAL server (47190) is a git checkout: "Update available → Update now" is a real choice
 *    with real steps (pull, npm ci, build), and the toast reports it when it is done.
 *
 * The state names are data.monster's own: idle, checking, available, downloading, installing,
 * uptodate, error.
 */

import { browser as env } from '$app/environment';
import { apiUrl, authHeaders } from '$lib/client/api';

export type UpdateStatus = 'idle' | 'checking' | 'available' | 'downloading' | 'installing' | 'uptodate' | 'error';

/** Which half this page is talking to. */
export type UpdateScope = 'local' | 'hosted';

export interface UpdateStep {
	name: string;
	ok: boolean;
	output: string;
}

export interface UpdateState {
	status: UpdateStatus;
	/** This page's build commit (stamped at build time). */
	pageCommit: string;
	/** The commit the server says it is running. */
	serverCommit: string;
	/** The newest commit published on origin/main. */
	latest: string | null;
	behind: number;
	/** The page is running older code than the server (hosted SPA after a deploy). */
	stalePage: boolean;
	/** A newer commit exists for the local checkout. */
	updateAvailable: boolean;
	dirty: boolean;
	isRepo: boolean;
	scope: UpdateScope;
	steps: UpdateStep[];
	error: string | null;
	/** True once an update ran successfully — the "done" toast. */
	justUpdated: boolean;
	/** The toast is showing (persistent until dismissed, like data.monster). */
	toastVisible: boolean;
	/** The toast is reporting a finished update rather than an offered one. */
	toastDone: boolean;
}

/** localStorage key: the version whose toast was dismissed — a newer one toasts again. */
const DISMISS_KEY = 'monster-update-toast-dismissed';

function readDismissed(): string {
	try {
		return localStorage.getItem(DISMISS_KEY) ?? '';
	} catch {
		return '';
	}
}

function rememberDismissed(version: string): void {
	try {
		localStorage.setItem(DISMISS_KEY, version);
	} catch {
		/* private mode — the toast simply shows again next time */
	}
}

const PAGE_COMMIT = import.meta.env.BUILD_COMMIT ?? 'unknown';

const initial: UpdateState = {
	status: 'idle',
	pageCommit: PAGE_COMMIT,
	serverCommit: '',
	latest: null,
	behind: 0,
	stalePage: false,
	updateAvailable: false,
	dirty: false,
	isRepo: false,
	scope: 'local',
	steps: [],
	error: null,
	justUpdated: false,
	toastVisible: false,
	toastDone: false
};

let state = $state<UpdateState>({ ...initial });

async function getJson<T>(path: string): Promise<T> {
	const res = await fetch(apiUrl(path), {
		headers: { accept: 'application/json', ...authHeaders(false) },
		cache: 'no-store'
	});
	if (!res.ok) throw new Error(`request failed (${res.status})`);
	return (await res.json()) as T;
}

/** Which half are we? The hosted build bakes a PUBLIC_API_ORIGIN; a local build talks to itself. */
export function scopeOf(): UpdateScope {
	return (import.meta.env.PUBLIC_API_ORIGIN ?? '') ? 'hosted' : 'local';
}

interface VersionPayload {
	commit: string;
	builtAt: string;
	checkout: { commit: string; branch: string; dirty: boolean; isRepo: boolean };
	stale: boolean;
}

interface CheckPayload {
	current: string;
	latest: string | null;
	behind: number;
	updateAvailable: boolean;
	dirty: boolean;
	isRepo: boolean;
	branch: string;
	error: string | null;
}

/** Ask the server what it runs, then (once) whether a newer commit is published. */
export async function checkForUpdates(opts: { fetchRemote?: boolean } = {}): Promise<void> {
	if (state.status === 'checking' || state.status === 'installing') return;
	state = { ...state, status: 'checking', error: null };
	try {
		const version = await getJson<VersionPayload>('/api/version');
		const serverCommit = version.commit;
		// The page and the server disagree → the page is running older code than the server.
		const stalePage = PAGE_COMMIT !== 'unknown' && serverCommit !== 'unknown' && PAGE_COMMIT !== serverCommit;

		let check: CheckPayload | null = null;
		try {
			check = await getJson<CheckPayload>(`/api/update/check${opts.fetchRemote === false ? '?fetch=0' : ''}`);
		} catch {
			/* the server may be a hosted-only deployment with no checkout — not an error here */
		}

		const updateAvailable = Boolean(check?.updateAvailable);
		const next: UpdateState = {
			...state,
			serverCommit,
			latest: check?.latest ?? null,
			behind: check?.behind ?? 0,
			dirty: check?.dirty ?? false,
			isRepo: check?.isRepo ?? version.checkout.isRepo,
			updateAvailable,
			stalePage,
			scope: scopeOf(),
			status: updateAvailable || stalePage ? 'available' : 'uptodate',
			error: check?.error ?? null
		};

		// The toast: one per version, and only until the person dismisses it (data.monster's rule).
		const toastVersion = stalePage ? `${PAGE_COMMIT}->${serverCommit}` : (check?.latest ?? '');
		const dismissed = readDismissed();
		const shouldToast = (stalePage || updateAvailable) && toastVersion !== '' && toastVersion !== dismissed;
		state = { ...next, toastVisible: shouldToast || state.toastVisible, toastDone: false };
	} catch (e) {
		state = {
			...state,
			status: 'error',
			error: e instanceof Error ? e.message : String(e),
			scope: scopeOf()
		};
	}
}

/** Run the update on the local checkout. Reports each step; the caller then offers a reload. */
export async function applyUpdate(): Promise<void> {
	state = { ...state, status: 'installing', error: null, steps: [], toastVisible: true, toastDone: false };
	try {
		const res = await fetch(apiUrl('/api/update/apply'), {
			method: 'POST',
			headers: { accept: 'application/json', ...authHeaders(false) }
		});
		const body = (await res.json()) as {
			ok: boolean;
			failedStep: string | null;
			steps: UpdateStep[];
			commit: string | null;
			error: string | null;
		};
		if (!body.ok) {
			state = {
				...state,
				status: 'error',
				steps: body.steps ?? [],
				error: body.error ?? 'the update did not finish'
			};
			return;
		}
		state = {
			...state,
			status: 'uptodate',
			steps: body.steps ?? [],
			serverCommit: body.commit ?? state.serverCommit,
			latest: body.commit ?? state.latest,
			updateAvailable: false,
			behind: 0,
			error: null,
			justUpdated: true,
			toastVisible: true,
			toastDone: true
		};
	} catch (e) {
		state = { ...state, status: 'error', error: e instanceof Error ? e.message : String(e) };
	}
}

/** Dismiss the toast for this version (it returns only when something newer arrives). */
export function dismissUpdateToast(): void {
	const version = state.stalePage ? `${PAGE_COMMIT}->${state.serverCommit}` : (state.latest ?? '');
	if (version) rememberDismissed(version);
	state = { ...state, toastVisible: false };
}

/** Reload the page — the one action a stale page needs, and the finish line of a local update. */
export function reloadPage(): void {
	location.reload();
}

export const updater = {
	get state() {
		return state;
	},
	checkForUpdates,
	applyUpdate,
	dismissUpdateToast,
	reloadPage,
	scopeOf
};

// The startup check runs once per page load, silently (data.monster's maybeCheckOnStartup).
let started = false;
export function maybeCheckOnStartup(): void {
	if (!env || started) return;
	started = true;
	void checkForUpdates();
}
