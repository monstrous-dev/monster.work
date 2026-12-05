import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatError } from '$lib/server/chat';
import { createWorkItem } from '$lib/server/workitems';
import { freshDb } from '$lib/server/testing';
import { PI_NOT_AUTHENTICATED } from '$lib/types';

// ——— the runtime glue, with the SDK mocked wholesale ———
// No real session, no provider, no network. What is under test is everything around the SDK:
// the explicit boundaries, settings-before-loader, the live-session cache, change detection,
// idle eviction, and the honest "not authenticated" answer.

const sdk = vi.hoisted(() => {
	const loaders: Array<{ opts: Record<string, unknown> }> = [];
	const runtime = {
		available: [] as Array<{ provider: string; id: string }>,
		getModel: vi.fn((provider: string, id: string) =>
			runtime.available.find((m) => m.provider === provider && m.id === id)
		),
		hasConfiguredAuth: vi.fn((provider: string) => runtime.available.some((m) => m.provider === provider)),
		getAvailableSnapshot: vi.fn(() => runtime.available),
		getError: vi.fn((): string | undefined => undefined)
	};
	const state = { noModel: false };
	const session = () => ({
		model: state.noModel ? undefined : { provider: 'anthropic', id: 'claude' },
		subscribe: () => () => {},
		prompt: async () => {},
		getLastAssistantText: () => undefined,
		messages: [],
		abort: vi.fn(async () => {}),
		dispose: vi.fn(),
		bindExtensions: vi.fn(async () => {})
	});
	return { loaders, runtime, state, session };
});

vi.mock('@earendil-works/pi-coding-agent', () => ({
	createAgentSession: vi.fn(async (opts: unknown) => {
		void opts;
		return { session: sdk.session(), extensionsResult: {} };
	}),
	ModelRuntime: { create: vi.fn(async () => sdk.runtime) },
	DefaultResourceLoader: class {
		opts: Record<string, unknown>;
		constructor(opts: Record<string, unknown>) {
			this.opts = opts;
			sdk.loaders.push(this);
		}
		async reload() {}
	},
	SessionManager: {
		continueRecent: vi.fn(() => 'session-manager:recent'),
		inMemory: vi.fn(() => 'session-manager:memory'),
		create: vi.fn(() => 'session-manager:created'),
		open: vi.fn(() => 'session-manager:open'),
		list: vi.fn(async () => [])
	},
	SettingsManager: { inMemory: vi.fn((settings: unknown, options: unknown) => ({ settings, options })) },
	// home-tools.ts (imported by pi.ts for the conductor's tools) calls defineTool at module load.
	defineTool: vi.fn(<T>(tool: T) => tool)
}));

import {
	createAgentSession,
	type ModelRuntime,
	ModelRuntime as ModelRuntimeMock,
	SessionManager
} from '@earendil-works/pi-coding-agent';
import {
	SESSION_IDLE_MS,
	activateHomeSession,
	getHomeSession,
	listHomeSessions,
	releaseHomeSession,
	abortItemSession,
	chooseModel,
	configSignature,
	createGrillSession,
	disposeAllSessions,
	ensurePiFiles,
	evictIdleSessions,
	getItemSession,
	grillPrompt,
	liveSessionCount,
	managerPrompt,
	MAX_TOKENS_FLOOR,
	inspectModelsJson,
	notAuthenticatedMessage,
	piPaths,
	piReady,
	piStatus,
	readHomeHistory,
	releaseItemSession
} from '$lib/server/pi';

let HOME = '';
let TMP = '';

/** A home with nothing configured yet. */
function home(): string {
	HOME = path.join(TMP, 'mw');
	return HOME;
}

const item = () =>
	createWorkItem(
		{ title: 'Fix login', spec: 'The login button never submits on Safari 17.', targetProject: 'E:/repo' },
		freshDb()
	);
const lastOptions = () => vi.mocked(createAgentSession).mock.calls.at(-1)![0]!;
const lastSession = async () => (await vi.mocked(createAgentSession).mock.results.at(-1)!.value).session;

beforeEach(() => {
	TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'monster-pi-'));
	sdk.runtime.available = [{ provider: 'anthropic', id: 'claude' }];
	sdk.runtime.getError.mockReturnValue(undefined);
	sdk.state.noModel = false;
	sdk.loaders.length = 0;
	vi.clearAllMocks();
});
afterEach(() => {
	disposeAllSessions();
	fs.rmSync(TMP, { recursive: true, force: true });
});

describe('piPaths / ensurePiFiles', () => {
	it('everything pi-related sits under the home, in one agent folder', () => {
		const p = piPaths('E:/home');
		expect(p).toEqual({
			agentDir: path.join('E:/home', 'pi-agent'),
			authPath: path.join('E:/home', 'pi-agent', 'auth.json'),
			modelsPath: path.join('E:/home', 'pi-agent', 'models.json'),
			settingsPath: path.join('E:/home', 'pi-agent', 'settings.json'),
			sessionsDir: path.join('E:/home', 'pi-sessions')
		});
	});

	it('seeds empty templates once and never overwrites what is there', () => {
		const h = home();
		expect(ensurePiFiles(h)).toEqual([piPaths(h).authPath, piPaths(h).modelsPath]);
		expect(fs.readFileSync(piPaths(h).authPath, 'utf8')).toBe('{}\n');
		expect(JSON.parse(fs.readFileSync(piPaths(h).modelsPath, 'utf8'))).toEqual({ providers: {} });
		expect(ensurePiFiles(h)).toEqual([]);
		fs.writeFileSync(piPaths(h).authPath, '{"anthropic":{"type":"api_key","key":"sk"}}');
		expect(ensurePiFiles(h)).toEqual([]);
		expect(fs.readFileSync(piPaths(h).authPath, 'utf8')).toContain('sk');
	});
});

describe('inspectModelsJson — the pattern’s config gotchas, as warnings', () => {
	it('nothing to say about an absent or empty file', () => {
		expect(inspectModelsJson(null)).toEqual({ error: null, warnings: [] });
		expect(inspectModelsJson('  ')).toEqual({ error: null, warnings: [] });
		expect(inspectModelsJson('{"providers":{}}')).toEqual({ error: null, warnings: [] });
	});

	it('an unusable file is an error', () => {
		expect(inspectModelsJson('{oops')).toMatchObject({ error: expect.stringContaining('not valid JSON') });
		expect(inspectModelsJson('[]')).toMatchObject({ error: expect.stringContaining('"providers"') });
	});

	it('warns about a baseUrl that carries the path pi appends itself, and a maxTokens under the floor', () => {
		const warnings = inspectModelsJson(
			JSON.stringify({
				providers: {
					'z-ai': {
						baseUrl: 'https://api.z.ai/api/coding/paas/v4/chat/completions',
						models: [
							{ id: 'glm', maxTokens: 8192 },
							{ id: 'ok', maxTokens: MAX_TOKENS_FLOOR }
						]
					}
				}
			})
		).warnings;
		expect(warnings).toHaveLength(2);
		expect(warnings[0]).toContain('provider "z-ai": baseUrl ends in /chat/completions');
		expect(warnings[1]).toContain('1 model on "z-ai" have a small output budget');
	});
});

describe('chooseModel / piReady / piStatus', () => {
	it('first available model, else none — and not authenticated is said in so many words', async () => {
		const h = home();
		sdk.runtime.available = [];
		expect(await piReady(h)).toBe(false);
		expect(notAuthenticatedMessage(h)).toBe(
			`pi is not authenticated — add credentials under ${path.join(h, 'pi-agent')} (a provider key in auth.json, or a provider with an apiKey in models.json)`
		);
		expect(await piStatus(h)).toMatchObject({ authenticated: false, model: null, error: null, warnings: [] });

		sdk.runtime.available = [
			{ provider: 'openai', id: 'gpt' },
			{ provider: 'anthropic', id: 'claude' }
		];
		expect(await piReady(h)).toBe(true);
		expect(await piStatus(h)).toMatchObject({
			authenticated: true,
			model: 'openai/gpt',
			agentDir: piPaths(h).agentDir
		});
	});

	it('a settings.json default wins when that provider is authenticated, and is skipped when it is not', async () => {
		const h = home();
		fs.mkdirSync(piPaths(h).agentDir, { recursive: true });
		fs.writeFileSync(piPaths(h).settingsPath, JSON.stringify({ defaultProvider: 'anthropic', defaultModel: 'claude' }));
		sdk.runtime.available = [
			{ provider: 'openai', id: 'gpt' },
			{ provider: 'anthropic', id: 'claude' }
		];
		const chosen = chooseModel(sdk.runtime as unknown as ModelRuntime, {
			defaultProvider: 'anthropic',
			defaultModel: 'claude'
		});
		expect(chosen).toMatchObject({ provider: 'anthropic', id: 'claude' });
		expect((await piStatus(h)).model).toBe('anthropic/claude');
		sdk.runtime.available = [{ provider: 'openai', id: 'gpt' }];
		expect((await piStatus(h)).model).toBe('openai/gpt');
	});

	it('a broken models.json or settings.json is reported, never thrown', async () => {
		const h = home();
		ensurePiFiles(h);
		fs.writeFileSync(piPaths(h).modelsPath, '{oops');
		expect(await piStatus(h)).toMatchObject({ authenticated: false, error: expect.stringContaining('not valid JSON') });
		expect(ModelRuntimeMock.create).not.toHaveBeenCalled();
		fs.writeFileSync(piPaths(h).modelsPath, '{"providers":{}}');
		fs.writeFileSync(piPaths(h).settingsPath, '[1,2]');
		expect(await piStatus(h)).toMatchObject({
			authenticated: false,
			error: expect.stringContaining('settings.json is unusable')
		});
	});

	it('carries the gotcha warnings and a runtime load error into the status', async () => {
		const h = home();
		ensurePiFiles(h);
		fs.writeFileSync(piPaths(h).modelsPath, '{"providers":{"x":{"baseUrl":"https://x/v1/chat/completions"}}}');
		sdk.runtime.getError.mockReturnValue('invalid models.json entry');
		expect(await piStatus(h)).toMatchObject({
			error: 'invalid models.json entry',
			warnings: [expect.stringContaining('/chat/completions')]
		});
	});
});

describe('getItemSession — the factory and its cache', () => {
	it('builds a session with every boundary explicit: app-owned cwd and agentDir, our settings manager handed to the loader, our session manager, no tools', async () => {
		const h = home();
		const it = item();
		const session = await getItemSession(it, h);

		expect(session).toBe(await lastSession());
		const opts = lastOptions();
		expect(opts.cwd).toBe(path.join(h, 'items', it.publicId));
		expect(opts.noTools).toBe('all');
		expect(opts.model).toMatchObject({ provider: 'anthropic', id: 'claude' });
		expect(opts.modelRuntime).toBe(sdk.runtime);
		expect(opts.sessionManager).toBe('session-manager:recent');
		expect(SessionManager.continueRecent).toHaveBeenCalledWith(
			path.join(h, 'items', it.publicId),
			path.join(h, 'pi-sessions', it.publicId)
		);

		// Gotcha #1: one settings manager, created before the loader, shared by loader and factory.
		const loader = sdk.loaders.at(-1)!;
		expect(loader.opts.settingsManager).toBe(opts.settingsManager);
		expect(opts.settingsManager).toMatchObject({
			options: { projectTrusted: true },
			settings: { defaultProjectTrust: 'always' }
		});
		expect(loader.opts).toMatchObject({
			cwd: path.join(h, 'items', it.publicId),
			agentDir: piPaths(h).agentDir,
			noExtensions: true,
			noSkills: true,
			noPromptTemplates: true,
			noThemes: true,
			noContextFiles: true,
			appendSystemPrompt: []
		});
		expect(String(loader.opts.systemPrompt)).toBe(managerPrompt(it));
		// Gotcha #2: always bound.
		expect(session.bindExtensions).toHaveBeenCalledTimes(1);
		expect(liveSessionCount()).toBe(1);
	});

	it('the manager prompt is short, names the persona and the item, and says there are no tools', () => {
		const prompt = managerPrompt({
			title: 'Fix login',
			spec: 'Button does nothing.',
			targetProject: null,
			status: 'captured',
			profile: null
		});
		expect(prompt.length).toBeLessThan(1200);
		expect(prompt).toContain('work manager');
		expect(prompt).toContain('Title: Fix login');
		expect(prompt).toContain('Button does nothing.');
		expect(prompt).toContain('Profile: default');
		expect(prompt).toContain('You have no tools');
		expect(grillPrompt()).toContain('ONLY a JSON array');
	});

	it('a session is busy until released; while busy a second turn is a 409; once idle it is reused warm', async () => {
		const h = home();
		const it = item();
		const first = await getItemSession(it, h);
		await expect(getItemSession(it, h)).rejects.toBeInstanceOf(ChatError);
		await expect(getItemSession(it, h)).rejects.toMatchObject({ status: 409 });
		releaseItemSession(it.publicId);
		expect(await getItemSession(it, h)).toBe(first);
		await expect(getItemSession(it, h)).rejects.toMatchObject({ status: 409 }); // busy again
		expect(createAgentSession).toHaveBeenCalledTimes(1);
	});

	it('gotcha #5: a changed credential file disposes the warm session and the next message gets a fresh one', async () => {
		const h = home();
		const it = item();
		const first = await getItemSession(it, h);
		releaseItemSession(it.publicId);
		const before = configSignature(h);
		// Unchanged: reused (and busy again until released).
		expect(await getItemSession(it, h)).toBe(first);
		releaseItemSession(it.publicId);
		// Credentials added (a different size, so a different signature even within one millisecond).
		fs.writeFileSync(piPaths(h).authPath, '{"anthropic":{"type":"api_key","key":"sk"}}');
		expect(configSignature(h)).not.toBe(before);
		const second = await getItemSession(it, h);
		expect(second).not.toBe(first);
		expect(first.dispose).toHaveBeenCalledTimes(1);
		expect(createAgentSession).toHaveBeenCalledTimes(2);
	});

	it('without credentials: 503 with a code, and no session is built at all', async () => {
		const it = item();
		sdk.runtime.available = [];
		const err = await getItemSession(it, home()).catch((e: unknown) => e);
		expect(err).toBeInstanceOf(ChatError);
		expect(err).toMatchObject({ status: 503, code: PI_NOT_AUTHENTICATED });
		expect(createAgentSession).not.toHaveBeenCalled();
	});

	it('a session that comes back without a model is disposed, not leaked', async () => {
		sdk.state.noModel = true;
		const it = item();
		await expect(getItemSession(it, home())).rejects.toMatchObject({ code: PI_NOT_AUTHENTICATED });
		expect((await lastSession()).dispose).toHaveBeenCalledTimes(1);
		expect(liveSessionCount()).toBe(0);
	});

	it('idle sessions are disposed after the TTL, and the cache never grows past its cap', async () => {
		const h = home();
		const a = item();
		const b = item();
		const sa = await getItemSession(a, h);
		releaseItemSession(a.publicId);
		const sb = await getItemSession(b, h);
		expect(evictIdleSessions(Date.now() + SESSION_IDLE_MS + 1)).toBe(1);
		expect(sa.dispose).toHaveBeenCalledTimes(1);
		expect(sb.dispose).not.toHaveBeenCalled(); // busy: its turn is still out
		releaseItemSession(b.publicId);

		// The cap: seventeen more, each idle again, and the oldest idle ones are shed.
		for (let i = 0; i < 17; i++) {
			const it = item();
			await getItemSession(it, h);
			releaseItemSession(it.publicId);
		}
		expect(liveSessionCount()).toBeLessThanOrEqual(16);
	});

	it('abort stops a busy session and is a no-op otherwise; disposeAllSessions tears the cache down', async () => {
		const h = home();
		const it = item();
		expect(await abortItemSession(it.publicId)).toBe(false);
		const session = await getItemSession(it, h);
		expect(await abortItemSession(it.publicId)).toBe(true);
		expect(session.abort).toHaveBeenCalledTimes(1);
		releaseItemSession(it.publicId);
		expect(await abortItemSession(it.publicId)).toBe(false);
		expect(disposeAllSessions()).toBe(1);
		expect(session.dispose).toHaveBeenCalledTimes(1);
		expect(liveSessionCount()).toBe(0);
	});
});

describe('createGrillSession', () => {
	it('is in-memory, tool-less, and wears the grilling prompt', async () => {
		await createGrillSession(home());
		expect(SessionManager.inMemory).toHaveBeenCalledTimes(1);
		expect(lastOptions()).toMatchObject({ noTools: 'all', sessionManager: 'session-manager:memory' });
		expect(String(sdk.loaders.at(-1)!.opts.systemPrompt)).toBe(grillPrompt());
	});
});

describe('the conductor sessions', () => {
	it('a blank start builds a fresh session (SessionManager.create) — the chat starts empty', async () => {
		const h = home();
		await getHomeSession(h);
		expect(SessionManager.create).toHaveBeenCalledWith(path.join(h, 'home'), path.join(h, 'pi-sessions', 'home'));
		expect(SessionManager.open).not.toHaveBeenCalled();
	});

	it('resume pins the chosen file (SessionManager.open) and listHomeSessions flags it active', async () => {
		const h = home();
		const file = path.join(h, 'pi-sessions', 'home', 'session-1.jsonl');
		vi.mocked(SessionManager.list).mockResolvedValue([
			{
				path: file,
				id: 'session-1',
				cwd: '',
				created: new Date(0),
				modified: new Date(1),
				messageCount: 3,
				firstMessage: 'hello there',
				allMessagesText: ''
			}
		] as never);
		// the real open() returns a manager that knows its own file
		vi.mocked(SessionManager.open).mockReturnValue({ getSessionFile: () => file } as never);
		const out = await activateHomeSession(h, file);
		expect(out).toEqual({ ok: true, path: file });
		expect(SessionManager.open).toHaveBeenCalledWith(file, path.join(h, 'pi-sessions', 'home'), path.join(h, 'home'));
		const sessions = await listHomeSessions(h);
		expect(sessions).toHaveLength(1);
		expect(sessions[0]).toMatchObject({ id: 'session-1', messageCount: 3, firstMessage: 'hello there', active: true });
	});

	it('activation is refused 409 while a turn runs, and an unknown file 404s', async () => {
		const h = home();
		await getHomeSession(h); // marks the conductor busy
		const busy = await activateHomeSession(h, null);
		expect(busy).toMatchObject({ ok: false, status: 409 });
		releaseHomeSession(); // stop the turn first — then other targets are reachable again
		const unknown = await activateHomeSession(h, path.join(h, 'pi-sessions', 'home', 'nope.jsonl'));
		expect(unknown).toMatchObject({ ok: false, status: 404 });
	});

	it('readHomeHistory is empty without an active session', () => {
		expect(readHomeHistory()).toEqual([]);
	});
});
