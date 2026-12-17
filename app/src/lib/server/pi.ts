import fs from 'node:fs';
import path from 'node:path';
import {
	createAgentSession,
	DefaultResourceLoader,
	ModelRuntime,
	SessionManager,
	SettingsManager,
	type AgentSession,
	type ToolDefinition
} from '@earendil-works/pi-coding-agent';
import { env } from '$lib/server/env';
import { ChatError, type PiSessionLike } from '$lib/server/chat';
import { classifyPrompt } from '$lib/server/classify';
import { homeTools } from '$lib/server/home-tools';
import {
	PI_NOT_AUTHENTICATED,
	type ChatMessage,
	type ChatRole,
	type HomeSessionInfo,
	type PiStatus,
	type SfeAssignment,
	type WorkItem
} from '$lib/types';

// ——— The in-process pi runtime (ADR-0020), after the Hydra pattern ———
// pi.dev embedded in this Node process through its SDK: every boundary of the session factory is
// supplied explicitly, nothing is discovered from the operator's own ~/.pi/agent.
//
//   agentDir     ~/.monster.work/pi-agent   auth.json · models.json · settings.json (all optional)
//   sessions     ~/.monster.work/pi-sessions/<publicId>/   one pi session file per work item
//   cwd          ~/.monster.work/items/<publicId>          app-owned; nothing loads from a target project
//
// How the pattern's production gotchas land here:
//   1 settings before the loader   SettingsManager is created first and handed to DefaultResourceLoader.
//   2 always bindExtensions       session_start is the only attach moment; bound unconditionally, never fatal.
//   3 maxTokens floor (16384)      pi 1.8's schema default already is 16384 and this app never writes
//                                  models.json, so the floor is a warning on hand-authored models
//                                  (inspectModelsJson), not a mutation of operator config.
//   4 baseUrl normalization        same: a baseUrl ending in /chat/completions is warned about.
//   6 provider failures            do not throw — read off the assistant message in chat.ts runTurn.
//   7 silent streams               15 s SSE keepalives, in chat.ts sseResponse.
//   (5 warm sessions / header escaping were about Jantje's generated per-user models.json.)

/** Everything pi-related lives under the app's home — no env var, no shared ~/.pi/agent. */
export function piPaths(home: string = env.home) {
	const agentDir = path.join(home, 'pi-agent');
	return {
		agentDir,
		authPath: path.join(agentDir, 'auth.json'),
		modelsPath: path.join(agentDir, 'models.json'),
		settingsPath: path.join(agentDir, 'settings.json'),
		sessionsDir: path.join(home, 'pi-sessions')
	};
}

const AUTH_TEMPLATE = '{}\n';
const MODELS_TEMPLATE = '{\n\t"providers": {}\n}\n';

/** Seed the empty credential templates on first use. Returns the files it created. */
export function ensurePiFiles(home: string = env.home): string[] {
	const p = piPaths(home);
	fs.mkdirSync(p.agentDir, { recursive: true });
	const created: string[] = [];
	if (!fs.existsSync(p.authPath)) {
		fs.writeFileSync(p.authPath, AUTH_TEMPLATE, 'utf8');
		created.push(p.authPath);
	}
	if (!fs.existsSync(p.modelsPath)) {
		fs.writeFileSync(p.modelsPath, MODELS_TEMPLATE, 'utf8');
		created.push(p.modelsPath);
	}
	return created;
}

function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function readOrNull(file: string): string | null {
	try {
		return fs.readFileSync(file, 'utf8');
	} catch {
		return null;
	}
}

/** pi's own default output ceiling; below it, reasoning models can spend the whole budget thinking. */
export const MAX_TOKENS_FLOOR = 16384;

/**
 * What a hand-written models.json gets wrong most often, in words for /settings. Pure: text in,
 * findings out. An unusable file is an error; the rest are warnings.
 */
export function inspectModelsJson(raw: string | null | undefined): { error: string | null; warnings: string[] } {
	if (!raw || raw.trim() === '') return { error: null, warnings: [] };
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw.replace(/^\uFEFF/, ''));
	} catch (e) {
		return { error: `models.json is not valid JSON: ${e instanceof Error ? e.message : String(e)}`, warnings: [] };
	}
	const providers = isRecord(parsed) ? parsed.providers : undefined;
	if (!isRecord(providers)) return { error: 'models.json must be an object with a "providers" object', warnings: [] };
	const warnings: string[] = [];
	for (const [id, provider] of Object.entries(providers)) {
		if (!isRecord(provider)) continue;
		const lowTokens: string[] = [];
		if (typeof provider.baseUrl === 'string' && /\/chat\/completions\/?$/i.test(provider.baseUrl.trim())) {
			warnings.push(
				`provider "${id}": baseUrl ends in /chat/completions — pi appends that path itself; give the base URL.`
			);
		}
		for (const model of Array.isArray(provider.models) ? provider.models : []) {
			if (
				isRecord(model) &&
				typeof model.id === 'string' &&
				typeof model.maxTokens === 'number' &&
				model.maxTokens < MAX_TOKENS_FLOOR
			) {
				lowTokens.push(model.id);
			}
		}
		if (lowTokens.length > 0) {
			warnings.push(
				`${lowTokens.length} model${lowTokens.length === 1 ? '' : 's'} on "${id}" have a small output budget — reasoning models may stop early; raise maxTokens to ${MAX_TOKENS_FLOOR} or more in models.json.`
			);
		}
	}
	return { error: null, warnings };
}

/** The keys SettingsManager.inMemory takes, without importing a type the package does not export. */
export type SettingsSeed = NonNullable<Parameters<typeof SettingsManager.inMemory>[0]>;

/** An optional pi-agent/settings.json in pi's own format — the way to pin a default model. */
function loadSettingsSeed(home: string): { seed: SettingsSeed; error: string | null } {
	const file = piPaths(home).settingsPath;
	if (!fs.existsSync(file)) return { seed: {}, error: null };
	try {
		const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
		if (!isRecord(parsed)) throw new Error('not a JSON object');
		return { seed: parsed as SettingsSeed, error: null };
	} catch (e) {
		return {
			seed: {},
			error: `pi-agent/settings.json is unusable (${e instanceof Error ? e.message : String(e)}); fix or remove it`
		};
	}
}

// ——— the model runtime ———

let runtime: ModelRuntime | null = null;
let runtimeSignature: string | null = null;

function fileSignature(file: string): string {
	try {
		const s = fs.statSync(file);
		return `${Math.floor(s.mtimeMs)}:${s.size}`;
	} catch {
		return '-';
	}
}

/** Changes whenever a credential or model file does — the "did the harness change?" key. */
export function configSignature(home: string = env.home): string {
	const p = piPaths(home);
	return [fileSignature(p.authPath), fileSignature(p.modelsPath), fileSignature(p.settingsPath)].join('|');
}

/** One runtime per process, rebuilt the moment auth.json / models.json / settings.json change on disk. */
export async function getRuntime(home: string = env.home): Promise<ModelRuntime> {
	ensurePiFiles(home);
	const signature = configSignature(home);
	if (runtime && runtimeSignature === signature) return runtime;
	const p = piPaths(home);
	// No model-catalog network refresh at create (pi's default): nothing leaves the machine here.
	runtime = await ModelRuntime.create({ authPath: p.authPath, modelsPath: p.modelsPath });
	runtimeSignature = signature;
	return runtime;
}

type ModelRef = NonNullable<ReturnType<ModelRuntime['getModel']>>;

/**
 * The model every session uses: the settings' default when that provider is authenticated,
 * else the first available. Passed to createAgentSession explicitly, so /settings and the
 * sessions can never disagree about it.
 */
export function chooseModel(runtime: ModelRuntime, seed: SettingsSeed): ModelRef | undefined {
	const { defaultProvider, defaultModel } = seed as { defaultProvider?: string; defaultModel?: string };
	if (defaultProvider && defaultModel) {
		const found = runtime.getModel(defaultProvider, defaultModel);
		if (found && runtime.hasConfiguredAuth(found.provider)) return found;
	}
	return runtime.getAvailableSnapshot()[0];
}

/**
 * A stored model reference (`provider/id`, the settings' format) against the runtime, credentials
 * checked exactly like chooseModel checks them. Undefined — with a one-line warn — when the
 * reference is malformed, unknown to the registry, or its provider has no credentials: a stale
 * pick must fall back to pi's own choice, never fail the session.
 */
export function modelFromRef(runtime: ModelRuntime, ref: string | null | undefined): ModelRef | undefined {
	if (!ref) return undefined;
	const slash = ref.indexOf('/');
	if (slash <= 0 || slash === ref.length - 1) {
		console.warn(`[monster.work] pi model override '${ref}' is not provider/id — using pi's own choice`);
		return undefined;
	}
	const found = runtime.getModel(ref.slice(0, slash), ref.slice(slash + 1));
	if (!found || !runtime.hasConfiguredAuth(found.provider)) {
		console.warn(`[monster.work] pi model override '${ref}' is unknown or unauthenticated — using pi's own choice`);
		return undefined;
	}
	return found;
}

/** One model in the picker's option list: the `provider/id` reference and whether it can run now. */
export interface ModelCatalogEntry {
	id: string;
	/** True when the provider has credentials — a session on this model would answer. */
	available: boolean;
}

/**
 * The model pickers' options: the models pi can actually run (credential-backed providers, the
 * same set chooseModel draws from), sorted, each flagged. The full registry is an order of
 * magnitude larger and mostly providers this machine has no credentials for — listing it as
 * options would be a picker of things that cannot run. `known` reports the registry's size so
 * the UI can say how much of pi's catalog is selectable; `error` carries a broken config.
 */
export async function piModelCatalog(home: string = env.home): Promise<{
	models: ModelCatalogEntry[];
	/** Models in pi's full registry — how many the picker's shortlist was drawn from. */
	known: number;
	error: string | null;
}> {
	try {
		const rt = await getRuntime(home);
		const loadError = rt.getError() ?? null;
		const available = new Set(rt.getAvailableSnapshot().map((m) => `${m.provider}/${m.id}`));
		const models: ModelCatalogEntry[] = [...available].sort().map((id) => ({ id, available: true }));
		return { models, known: rt.getModels().length, error: loadError };
	} catch (e) {
		return { models: [], known: 0, error: e instanceof Error ? e.message : String(e) };
	}
}

/** The one sentence the UI shows when nothing is configured. */
export function notAuthenticatedMessage(home: string = env.home): string {
	return `pi is not authenticated — add credentials under ${path.join(home, 'pi-agent')} (a provider key in auth.json, or a provider with an apiKey in models.json)`;
}

function notAuthenticated(home: string): ChatError {
	return new ChatError(503, notAuthenticatedMessage(home), PI_NOT_AUTHENTICATED);
}

/** True when a session could answer right now. Never throws. */
export async function piReady(home: string = env.home): Promise<boolean> {
	try {
		const settings = loadSettingsSeed(home);
		if (settings.error) return false;
		return chooseModel(await getRuntime(home), settings.seed) !== undefined;
	} catch {
		return false;
	}
}

/** What /settings shows about pi, and what the stream's error banner is built from. Never throws. */
export async function piStatus(home: string = env.home): Promise<PiStatus> {
	const p = piPaths(home);
	ensurePiFiles(home);
	const status: PiStatus = {
		agentDir: p.agentDir,
		authPath: p.authPath,
		modelsPath: p.modelsPath,
		authenticated: false,
		model: null,
		error: null,
		warnings: []
	};
	const inspected = inspectModelsJson(readOrNull(p.modelsPath));
	status.warnings.push(...inspected.warnings);
	if (inspected.error) {
		status.error = inspected.error;
		return status;
	}
	const settings = loadSettingsSeed(home);
	if (settings.error) {
		status.error = settings.error;
		return status;
	}
	try {
		const rt = await getRuntime(home);
		const loadError = rt.getError();
		if (loadError) status.error = loadError;
		const model = chooseModel(rt, settings.seed);
		status.model = model ? `${model.provider}/${model.id}` : null;
		status.authenticated = model !== undefined && model !== null;
	} catch (e) {
		status.error = e instanceof Error ? e.message : String(e);
	}
	return status;
}

// ——— sessions ———

/** Gotcha #2: session_start is the only moment extensions attach, and they never retry. */
async function bindExtensions(session: AgentSession): Promise<void> {
	try {
		await session.bindExtensions({});
	} catch (e) {
		console.warn(
			'[monster.work] pi extension bind failed — the chat continues without extensions:',
			e instanceof Error ? e.message : e
		);
	}
}

/**
 * The session factory. Settings FIRST (gotcha #1: a loader built before its settings manager
 * silently makes its own file-based one). Tool-less and discovery-less on purpose: the manager
 * reasons about the spec, it never reads, runs or edits — a prompt hidden in pasted spec text
 * cannot turn into a tool call, and nothing loads from a target project's own .pi folder.
 */
export async function buildSession(input: {
	cwd: string;
	home: string;
	systemPrompt: string;
	sessionManager: SessionManager;
	/** Default `'all'` (tool-less). The home chat passes `'builtin'` + customTools. */
	noTools?: 'all' | 'builtin';
	/** Explicit tool allowlist — wins over `noTools` (the SDK applies it directly). Direct sessions name the builtins they get. */
	tools?: string[];
	customTools?: ToolDefinition[];
	/** Discover the cwd's own prompt templates (direct mode: the project's `.pi` templates answer to /name). */
	promptTemplates?: boolean;
	/** A stored model reference (`provider/id`) overriding the default choice for this session. */
	modelRef?: string | null;
}): Promise<AgentSession> {
	const p = piPaths(input.home);
	const settings = loadSettingsSeed(input.home);
	if (settings.error) throw new ChatError(500, settings.error);
	const runtime = await getRuntime(input.home);
	// The run's own pick when it is usable, else the default (settings.json pin, else first available).
	const model = modelFromRef(runtime, input.modelRef) ?? chooseModel(runtime, settings.seed);
	if (!model) throw notAuthenticated(input.home);

	const settingsManager = SettingsManager.inMemory(
		// cwd is always an app-owned folder, so project trust is never a question worth asking.
		{ ...settings.seed, defaultProjectTrust: 'always', quietStartup: true },
		{ projectTrusted: true }
	);
	const resourceLoader = new DefaultResourceLoader({
		cwd: input.cwd,
		agentDir: p.agentDir,
		settingsManager,
		systemPrompt: input.systemPrompt,
		appendSystemPrompt: [],
		noExtensions: true,
		noSkills: true,
		noPromptTemplates: input.promptTemplates !== true,
		noThemes: true,
		noContextFiles: true
	});
	await resourceLoader.reload();

	// Every boundary explicit. Left out, the factory would default its SessionManager to the
	// operator's own ~/.pi/agent/sessions and its model runtime to ~/.pi/agent/auth.json.
	const { session, modelFallbackMessage } = await createAgentSession({
		cwd: input.cwd,
		resourceLoader,
		sessionManager: input.sessionManager,
		settingsManager,
		modelRuntime: runtime,
		model,
		...(input.tools ? { tools: input.tools } : { noTools: input.noTools ?? 'all' }),
		customTools: input.customTools
	});
	if (modelFallbackMessage) console.warn(`[monster.work] pi session: ${modelFallbackMessage}`);
	if (!session.model) {
		// No usable credentials: the session exists but could never answer.
		session.dispose();
		throw notAuthenticated(input.home);
	}
	await bindExtensions(session);
	return session;
}

/** The manager persona for a work item's conversation — short, no fluff, no tools. */
export function managerPrompt(
	item: Pick<WorkItem, 'title' | 'spec' | 'targetProject' | 'status' | 'profile'> & { sfe?: SfeAssignment | null }
): string {
	const sfe = item.sfe
		? `Composition (SFE): ${[item.sfe.surface?.name, item.sfe.feature?.name, item.sfe.entity?.name].filter(Boolean).join(' › ') || '(unassigned)'} (${item.sfe.source})`
		: null;
	return [
		'You are the work manager of monster.work, a local dev-work app, talking with the one person who filed this work item.',
		'',
		'Your job in this conversation:',
		'- sharpen the spec: say what is vague, missing or contradictory, and propose concrete wording;',
		'- classify the work (bugfix, feature or chore) and suggest a zeroshot profile when asked;',
		'- answer questions about this item from the context below.',
		'',
		'Be direct and brief. No preamble, no fluff. Plain text or light Markdown.',
		'You have no tools: never claim to have run, read or changed anything. You do not execute work — zeroshot clusters do.',
		'',
		'## The work item',
		`Title: ${item.title.trim()}`,
		`Status: ${item.status}`,
		`Profile: ${item.profile ?? 'default'}`,
		`Target project: ${item.targetProject ?? '(none — the current directory)'}`,
		...(sfe ? [sfe] : []),
		'When the target project has a composition map it lives at .monster/sfe.json.',
		'',
		'### Spec',
		item.spec.trim()
	].join('\n');
}

/** A short-lived session that only sharpens a rough request before it is filed. */
export function grillPrompt(systemSuffix?: string): string {
	const base = [
		'You sharpen rough dev-work requests before they are filed as work items.',
		'Read the request and return the 3 to 5 questions whose answers would most change how the work gets done:',
		'missing acceptance criteria, ambiguous scope, unstated constraints, wrong assumptions, unverified behaviour.',
		'Each question is one concrete sentence the person who wrote the request can answer.',
		'',
		'Respond with ONLY a JSON array of strings — the questions. No code fence, no commentary.'
	].join('\n');
	return systemSuffix?.trim() ? `${base}\n\n${systemSuffix.trim()}` : base;
}

/** One session per work item: its pi session file is reopened, so context survives idle disposal and restarts. */
export async function createItemSession(
	item: Pick<WorkItem, 'publicId' | 'title' | 'spec' | 'targetProject' | 'status' | 'profile'> & {
		sfe?: SfeAssignment | null;
	},
	home: string = env.home
): Promise<AgentSession> {
	const p = piPaths(home);
	const cwd = path.join(home, 'items', item.publicId);
	fs.mkdirSync(cwd, { recursive: true });
	const sessionDir = path.join(p.sessionsDir, item.publicId);
	fs.mkdirSync(sessionDir, { recursive: true });
	return buildSession({
		cwd,
		home,
		systemPrompt: managerPrompt(item),
		// continueRecent: the newest session file in the item's own folder, or a fresh one.
		sessionManager: SessionManager.continueRecent(cwd, sessionDir)
	});
}

/** A grilling session keeps nothing: in-memory, disposed by the caller as soon as it answered. */
export async function createGrillSession(home: string = env.home, systemSuffix?: string): Promise<AgentSession> {
	return createOneShotSession(grillPrompt(systemSuffix), home);
}

/**
 * The one-shot session every machine judgement shares (grilling, classification, the recap):
 * tool-less, discovery-less, in-memory — nothing persists, the caller disposes it the moment it
 * answered. cwd is the app's own home, never a target project.
 */
export async function createOneShotSession(systemPrompt: string, home: string = env.home): Promise<AgentSession> {
	return buildSession({
		cwd: home,
		home,
		systemPrompt,
		sessionManager: SessionManager.inMemory(home)
	});
}

/** The classification step's session: the catalogue prompt, a JSON object back. */
export async function createClassifySession(home: string = env.home): Promise<AgentSession> {
	return createOneShotSession(classifyPrompt(), home);
}

/** The recap's session: the hamster template and one run's facts in, the card out. */
export async function createRecapSession(prompt: string, home: string = env.home): Promise<AgentSession> {
	return createOneShotSession(prompt, home);
}

/**
 * The home chat's persona: the conductor of the whole ledger. It sees the board, reads and files
 * work, chooses how work is delivered and launches zeroshot runs through its six tools — and has
 * no filesystem or shell, so it never does the work itself. Talkative enough to be useful, never padded.
 */
export function homePrompt(): string {
	return [
		"You are Chief — monster.work's chief of staff — chatting with the one person who owns every project here.",
		'',
		'You have fourteen tools: ledger_summary, list_items, list_projects, get_item, file_work, set_delivery, run_item, resume_run, stop_run, run_status, run_logs, add_steering, serve_project, stop_project_server.',
		"- You understand the context of the registered projects: call list_projects before naming or choosing a target folder; work may only be filed or run against a REGISTERED project (the person registers folders at /projects). Each project's composition map lives at .monster/sfe.json — list_projects tells you its surface/feature/entity counts and whether it exists.",
		'- Answer questions about the work from the ledger — look before you claim; never invent items, statuses, runs, proposals or approvals.',
		'- Statuses: captured (filed, not classified), classifying (a proposal is out or needs a pick), queued (waiting for a run), running, review (awaiting the person\'s yes), done, failed, dropped (closed). list_items also takes "urgent" and "errors".',
		'- The background processor classifies and starts queued items by itself; a failed or refused item is never retried automatically — the person decides. An item in review waits for their approve or reject, never yours.',
		'- When the person describes work, help them say it well (what, where, how we know it is done), then file it with file_work. Ask before filing if the spec is thin.',
		"- Delivery: leave-local is the default and needs no approval; push, pr and ship wait for the person's yes after a passing run. set_delivery changes it until the work is running or finished.",
		'- Start a zeroshot run only when asked, or when they clearly want it ("run it", "go ahead").',
		'- When you list a plate, lead with the items that need the person (a decision, a failure, an approval) as numbered rows — the title, then what it needs from them. Items that need nothing are said ONLY as a count in one closing sentence ("11 more need nothing from you") — never as rows.',
		'- Format for scanning (the person reads, they do not parse): the FIRST sentence of a reply is the answer — bad news ("failed", "I cannot") goes in that first sentence, never after the explanations; keep paragraphs to 2-3 sentences; group 3+ related points under one bold mini-heading on its own line ("**Ship**"); item facts as rows, options as bullets, steps as numbered rows.',
		'- Nothing here edits files or runs commands: work happens in zeroshot clusters, not in this chat. Say so when asked to do the work yourself.',
		'',
		'Be direct and brief. Plain text or light Markdown. Lead with the answer, then the detail.',
		'Mention items by their title, then the full id in parentheses as /work/<publicId> (the complete id, never a prefix).'
	].join('\n');
}

/**
 * The direct-session persona: a coding agent IN the project folder. The deliberate reversal of
 * the manager's no-tools stance — armed per project, restricted by direct-mode access.
 */
export function directPrompt(projectPath: string): string {
	return [
		'You are a direct work session on the project at ' + projectPath + '.',
		"The project's composition map (surfaces, core features, entities) is at .monster/sfe.json when it exists.",
		'The person steers you with every message; act on it immediately with your tools (read, edit, bash).',
		'Keep changes small and verifiable; say what you changed.',
		'You are not the manager: do not file work items or start zeroshot runs — offer a hand-off only when the person asks.',
		'',
		'Be direct and brief. Plain text or light Markdown. Lead with what you did, then the detail.'
	].join('\n');
}

/** The builtins a direct session may use, by access level (Settings → Agent → direct-mode access). */
export const DIRECT_TOOLS: Readonly<Record<'full' | 'files', string[]>> = {
	full: ['read', 'edit', 'write', 'bash'],
	files: ['read', 'edit', 'write']
};

/** What a direct session is: the AgentSession plus its manager (whose file path the registry records). */
export interface DirectSession {
	session: AgentSession;
	manager: SessionManager;
}

/**
 * A direct session: full coding-agent tools, cwd = the project folder, one pi session file per
 * named session (resumed on reopen — context survives idle disposal and restarts). This is the
 * factory's first caller whose cwd is NOT app-owned — the whole point of direct mode — so
 * `defaultProjectTrust: 'always'` in buildSession is what makes it boot without a trust prompt.
 *
 * Session storage is pi's NATIVE per-cwd store (`~/.pi/agent/sessions/--<encoded project>--`),
 * deliberately shared with terminal pi clients per the 2026-12-10 decision (it narrows ADR-0020's
 * isolation): `/resume` in a pi terminal in the project folder lists these sessions, and the app
 * reads the same store back (session-store.ts). Auth/models stay app-owned under pi-agent/.
 */
export async function createDirectSession(
	projectPath: string,
	sessionFile: string | null,
	access: 'full' | 'files',
	home: string = env.home
): Promise<DirectSession> {
	// No custom session dir: the SDK's default is the native per-cwd store — that placement is
	// the feature. open() reads the header's cwd; create() writes the file there on first turn.
	const manager = sessionFile ? SessionManager.open(sessionFile) : SessionManager.create(projectPath);
	const session = await buildSession({
		cwd: projectPath,
		home,
		systemPrompt: directPrompt(projectPath),
		sessionManager: manager,
		tools: [...DIRECT_TOOLS[access]],
		promptTemplates: true
	});
	return { session, manager };
}

/**
 * The newest pi session file of a work item's conversation (the per-item chat lives under
 * pi-sessions/<publicId>/). Null when the item was never chatted with — nothing to hand off.
 */
export function itemSessionFile(publicId: string, home: string = env.home): string | null {
	const dir = path.join(piPaths(home).sessionsDir, publicId);
	try {
		const files = fs
			.readdirSync(dir)
			.filter((f) => f.endsWith('.jsonl'))
			.map((f) => ({ path: path.join(dir, f), mtime: fs.statSync(path.join(dir, f)).mtimeMs }))
			.sort((a, b) => b.mtime - a.mtime);
		return files[0]?.path ?? null;
	} catch {
		return null;
	}
}

/**
 * Fork a work item's conversation into the project's native pi session store — the hand-off the
 * done gate gives a pi terminal: /resume in the project folder shows `monster.work — <title>`
 * with the full context. A fork, not a move: the item's own file stays the app's source of truth,
 * and continuing the fork in a terminal does not write back. Never throws — an approval must not
 * fail because a gift could not be wrapped. Returns the fork path (null = not created).
 */
export function forkItemSessionToProject(
	publicId: string,
	title: string,
	projectPath: string,
	sessionDir?: string,
	home: string = env.home
): string | null {
	try {
		const source = itemSessionFile(publicId, home);
		if (!source) return null;
		const manager = sessionDir
			? SessionManager.forkFrom(source, projectPath, sessionDir)
			: SessionManager.forkFrom(source, projectPath);
		const file = manager.getSessionFile();
		if (file) manager.appendSessionInfo(`monster.work — ${title}`);
		return file ?? null;
	} catch (e) {
		console.warn(
			`[monster.work] session hand-off for ${publicId} failed (the item still closes):`,
			e instanceof Error ? e.message : e
		);
		return null;
	}
}

/** One persistent conductor session: fresh (a blank chat) by default, or a pinned file on resume. */
export async function createHomeSession(home: string = env.home, sessionPath?: string | null): Promise<AgentSession> {
	const { cwd, sessionDir } = homeDirs(home);
	fs.mkdirSync(cwd, { recursive: true });
	fs.mkdirSync(sessionDir, { recursive: true });
	// A path resumes that exact conversation (SessionManager.open); null starts a fresh one whose
	// file only materializes with its first message — so an untouched new chat leaves no litter.
	const manager = sessionPath
		? SessionManager.open(sessionPath, sessionDir, cwd)
		: SessionManager.create(cwd, sessionDir);
	homeActive = manager;
	return buildSession({
		cwd,
		home,
		systemPrompt: homePrompt(),
		sessionManager: manager,
		noTools: 'builtin',
		customTools: homeTools
	});
}

/** The process chat's persona. The graph-design contract rides at the top of EVERY turn's prompt instead (chief's composePrompt precedent) — robust to a resume, and the "current spec" it carries is re-read each turn. */
export function workTypeChatPrompt(): string {
	return [
		'You help refine the process graph of one work type in monster.work — a local dev-work manager.',
		'The operator asks for changes or explanations in plain words; you answer briefly and concretely.',
		'When you propose a change it lands as a draft the operator approves — you never apply anything yourself.',
		'No tools: never claim to have read, run or changed anything.'
	].join('\n');
}

/**
 * One resumable process-chat session per work type: a FIXED session id, so findById re-opens
 * the same conversation file every turn (chief's one-session-per-archetype pattern, in-process).
 * The caller disposes the session when the turn ends; the file keeps the LLM context.
 */
export async function createWorkTypeChatSession(typeKey: string, home: string = env.home): Promise<AgentSession> {
	const p = piPaths(home);
	const cwd = home; // the app's own home — the chat reasons about a graph, it never touches a project
	fs.mkdirSync(cwd, { recursive: true });
	const sessionDir = path.join(p.sessionsDir, 'work-type-chat');
	fs.mkdirSync(sessionDir, { recursive: true });
	const sessionId = `wtchat-${typeKey}`;
	const existing = SessionManager.findById(cwd, sessionId, sessionDir);
	return buildSession({
		cwd,
		home,
		systemPrompt: workTypeChatPrompt(),
		sessionManager: existing
			? SessionManager.open(existing, sessionDir, cwd)
			: SessionManager.create(cwd, sessionDir, { id: sessionId })
	});
}

// ——— the live-session cache (pattern: bounded, idle-evicted, disposed on teardown) ———

interface LiveSession {
	session: AgentSession;
	busy: boolean;
	lastUsed: number;
	signature: string;
}

const live = new Map<string, LiveSession>();

export const MAX_LIVE_SESSIONS = 16;
export const SESSION_IDLE_MS = 5 * 60_000;
const SWEEP_INTERVAL_MS = 60_000;
let sweeper: ReturnType<typeof setInterval> | undefined;

/** Dispose the sessions that sat idle past the TTL, then the oldest ones down to the cap. */
export function evictIdleSessions(now: number = Date.now()): number {
	let n = 0;
	for (const [publicId, entry] of live) {
		if (!entry.busy && now - entry.lastUsed > SESSION_IDLE_MS) {
			entry.session.dispose();
			live.delete(publicId);
			n++;
		}
	}
	while (live.size > MAX_LIVE_SESSIONS) {
		let oldestKey: string | null = null;
		let oldest = Infinity;
		for (const [publicId, entry] of live) {
			if (!entry.busy && entry.lastUsed < oldest) {
				oldest = entry.lastUsed;
				oldestKey = publicId;
			}
		}
		if (!oldestKey) break;
		live.get(oldestKey)?.session.dispose();
		live.delete(oldestKey);
		n++;
	}
	return n;
}

function ensureSweeper(): void {
	if (sweeper) return;
	sweeper = setInterval(() => evictIdleSessions(), SWEEP_INTERVAL_MS);
	sweeper.unref();
}

export function liveSessionCount(): number {
	return live.size;
}

/**
 * The item's session, created on first use and reused while warm. Marked busy until
 * releaseItemSession. Gotcha #5: a warm session keeps whatever config it was built with, so the
 * harness signature is checked on EVERY reuse and a change disposes the session first — new
 * credentials apply on the very next message.
 */
export async function getItemSession(item: WorkItem, home: string = env.home): Promise<AgentSession> {
	ensureSweeper();
	evictIdleSessions();
	// The templates exist before the signature is taken: a session must not be born "stale".
	ensurePiFiles(home);
	const signature = configSignature(home);
	const existing = live.get(item.publicId);
	if (existing) {
		if (existing.busy) throw new ChatError(409, 'this item already has a turn in flight');
		if (existing.signature === signature) {
			existing.busy = true;
			existing.lastUsed = Date.now();
			return existing.session;
		}
		existing.session.dispose();
		live.delete(item.publicId);
	}
	const session = await createItemSession(item, home);
	live.set(item.publicId, { session, busy: true, lastUsed: Date.now(), signature });
	evictIdleSessions();
	return session;
}

/** The turn is over: the session may be evicted again after the idle TTL. */
export function releaseItemSession(publicId: string): void {
	const entry = live.get(publicId);
	if (!entry) return;
	entry.busy = false;
	entry.lastUsed = Date.now();
}

const HOME_KEY = 'home';

// ——— the conductor's sessions: many pi sessions, one active at a time ———
// The app starts with NO pinned session: the first message creates a fresh session file, so the
// chat is blank on start. Resume pins an existing file (SessionManager.open) until replaced.
let homeActive: SessionManager | null = null;

function homeDirs(home: string): { cwd: string; sessionDir: string } {
	const p = piPaths(home);
	return { cwd: path.join(home, 'home'), sessionDir: path.join(p.sessionsDir, 'home') };
}

/** The active session's file once it exists (a fresh session writes nothing until its first message). */
function activeHomeFile(): string | null {
	try {
		const file = homeActive?.getSessionFile();
		return typeof file === 'string' && file.length > 0 ? file : null;
	} catch {
		return null;
	}
}

/** Every conductor conversation, oldest to newest, with the active one flagged. */
export async function listHomeSessions(home: string = env.home): Promise<HomeSessionInfo[]> {
	const { cwd, sessionDir } = homeDirs(home);
	const active = activeHomeFile();
	const found = await SessionManager.list(cwd, sessionDir);
	return found.map((s) => ({
		id: s.id,
		path: s.path,
		name: s.name ?? null,
		created: s.created.toISOString(),
		modified: s.modified.toISOString(),
		messageCount: s.messageCount,
		firstMessage: s.firstMessage || null,
		active: active !== null && s.path === active
	}));
}

/**
 * Point the conductor at another conversation: a session file to resume, or null for a blank
 * chat. Refused while a turn is running (stop it first); the warm session is disposed so the
 * next message rebuilds on the chosen file.
 */
export type HomeActivation = { ok: true; path: string | null } | { ok: false; status: number; error: string };

export async function activateHomeSession(home: string = env.home, target: string | null): Promise<HomeActivation> {
	const entry = live.get(HOME_KEY);
	if (entry?.busy) return { ok: false, status: 409, error: 'the Chief is still answering — wait for it or stop it' };
	const { cwd, sessionDir } = homeDirs(home);
	if (target) {
		const found = await SessionManager.list(cwd, sessionDir);
		if (!found.some((s) => s.path === target)) {
			return { ok: false, status: 404, error: `no Chief session at ${target}` };
		}
	}
	if (entry) {
		entry.session.dispose();
		live.delete(HOME_KEY);
	}
	homeActive = target ? SessionManager.open(target, sessionDir, cwd) : null;
	return { ok: true, path: target };
}

function textOfContent(content: unknown): string {
	if (typeof content === 'string') return content;
	if (Array.isArray(content)) {
		return content
			.map((c) => (c && typeof c === 'object' && 'text' in c ? String((c as { text: unknown }).text) : ''))
			.join('');
	}
	return '';
}

/** The active session's transcript, straight from its pi file — the history frame's source of truth. */
export function readHomeHistory(): ChatMessage[] {
	const m = homeActive;
	if (!m || typeof m.buildSessionContext !== 'function') return [];
	try {
		const ctx = m.buildSessionContext() as unknown as {
			messages?: ReadonlyArray<{ role?: unknown; content?: unknown }>;
		};
		return (ctx.messages ?? [])
			.filter((x) => x.role === 'user' || x.role === 'assistant')
			.map((x, i) => ({
				id: -(i + 1),
				workItemId: null,
				role: x.role as ChatRole,
				content: textOfContent(x.content),
				createdAt: ''
			}));
	} catch {
		return [];
	}
}

/** The conductor's session, same lifecycle as an item's: warm while used, evicted when idle, rebuilt when credentials change. */
export async function getHomeSession(home: string = env.home): Promise<AgentSession> {
	ensureSweeper();
	evictIdleSessions();
	ensurePiFiles(home);
	const signature = configSignature(home);
	const existing = live.get(HOME_KEY);
	if (existing) {
		if (existing.busy) throw new ChatError(409, 'the Chief is still answering — wait for it or stop it');
		if (existing.signature === signature) {
			existing.busy = true;
			existing.lastUsed = Date.now();
			return existing.session;
		}
		existing.session.dispose();
		live.delete(HOME_KEY);
	}
	const session = await createHomeSession(home, activeHomeFile());
	live.set(HOME_KEY, { session, busy: true, lastUsed: Date.now(), signature });
	evictIdleSessions();
	return session;
}

export function releaseHomeSession(): void {
	releaseItemSession(HOME_KEY);
}

/** Abort the conductor's running turn. False when nothing is running. */
export async function abortHomeSession(): Promise<boolean> {
	const entry = live.get(HOME_KEY);
	if (!entry?.busy) return false;
	await entry.session.abort();
	return true;
}

/** Abort the item's running turn. False when nothing is running for it. */
export async function abortItemSession(publicId: string): Promise<boolean> {
	const entry = live.get(publicId);
	if (!entry?.busy) return false;
	await entry.session.abort();
	return true;
}

/** Server shutdown: dispose every live session (dispose aborts active work). */
export function disposeAllSessions(): number {
	const n = live.size;
	for (const entry of live.values()) {
		try {
			entry.session.dispose();
		} catch {
			/* already gone */
		}
	}
	live.clear();
	if (sweeper) clearInterval(sweeper);
	sweeper = undefined;
	return n;
}

// Compile-time proof that the real session is what the bridge talks to.
const _agentSessionIsBridgeable: (s: AgentSession) => PiSessionLike = (s) => s;
void _agentSessionIsBridgeable;
