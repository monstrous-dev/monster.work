import { z } from 'zod';
import { ChatError, type PiSessionLike } from '$lib/server/chat';
import { ZEROSHOT_PROFILES, type ClassificationProposal, type WorkItem, type ZeroshotProfile } from '$lib/types';

// ——— Classification (chief parity): proposed by the model, confirmed by the person or the processor ———
// One classification is one short-lived pi session over the item's text: it names the zeroshot
// profile (= chief's archetype here) and, only when the text states one, the target project.
// proposeClassification RETURNS the proposal; nothing binds until it is confirmed. Same shape as
// grilling: synchronous, in-memory, disposed as soon as it answered, never persisted.

export type ClassifyItem = Pick<WorkItem, 'title' | 'spec' | 'targetProject' | 'profile'>;

/** The JSON object inside a model answer. */
export const ClassifyJson = z.object({
	profile: z.string().nullable().optional(),
	targetProject: z.string().nullable().optional(),
	rationale: z.string().optional()
});

/** A classification that takes longer than this is abandoned (the processor moves on; the item needs a pick). */
export const CLASSIFY_TIMEOUT_MS = 60_000;

/** The catalogue the classifier picks from, in words. */
export const PROFILE_BLURBS: Record<ZeroshotProfile, string> = {
	default: "zeroshot's own default cluster config — anything that fits no other profile",
	bugfix: 'something is broken and needs a fix',
	feature: 'new behaviour, or a change a user would notice',
	chore: 'maintenance, docs, dependencies, config, tooling'
};

export function classifyPrompt(): string {
	const catalogue = ZEROSHOT_PROFILES.map((p) => `- ${p} — ${PROFILE_BLURBS[p]}`).join('\n');
	return [
		'You are the classification step of monster.work, a local dev-work intake app. Classify ONE work item. You have no tools; judge the text alone.',
		'',
		'Profiles — choose exactly one key:',
		catalogue,
		'',
		'Target project: the local folder the work belongs to. Return a path ONLY when the text states it',
		'(an absolute path such as E:/monster.work/app). A bare repo name, a guess, or an invented path is null.',
		'If the item already carries a target project, echo it unchanged.',
		'',
		'Respond with ONLY this JSON object — no markdown, no prose:',
		'{"profile": "<key>", "targetProject": "<absolute path or null>", "rationale": "<one short sentence, at most 120 characters: why this profile fits — never a restatement of the spec>"}'
	].join('\n');
}

/** An absolute path: a drive letter, a leading slash, or `~/`. A bare name is not a target. */
export function isAbsolutePath(v: string): boolean {
	return /^(?:[A-Za-z]:[\\/]|\/|~\/)/.test(v);
}

function tryParse(s: string): unknown {
	try {
		return JSON.parse(s) as unknown;
	} catch {
		return undefined;
	}
}

/** First JSON object in a model reply: bare, fenced, or buried in prose (balanced-brace scan that respects strings). Undefined when there is none. */
export function extractJsonObject(text: string): unknown {
	const t = text.trim();
	const direct = tryParse(t);
	if (direct !== undefined) return direct;
	const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(t);
	if (fenced) {
		const p = tryParse(fenced[1].trim());
		if (p !== undefined) return p;
	}
	const start = t.indexOf('{');
	if (start === -1) return undefined;
	let depth = 0;
	let inStr = false;
	let esc = false;
	for (let i = start; i < t.length; i++) {
		const c = t[i];
		if (inStr) {
			if (esc) esc = false;
			else if (c === '\\') esc = true;
			else if (c === '"') inStr = false;
		} else if (c === '"') inStr = true;
		else if (c === '{') depth++;
		else if (c === '}') {
			depth--;
			if (depth === 0) return tryParse(t.slice(start, i + 1));
		}
	}
	return undefined;
}

/**
 * Fold a model answer into a proposal. What the item already says wins: a target project captured
 * at intake is echoed, and an explicitly chosen profile (anything but `default`) is kept without
 * asking the model at all. An unknown key, an off-format answer or a bare repo name means the
 * item needs a manual pick — never a guess.
 */
export function parseProposal(text: string, item: ClassifyItem): ClassificationProposal {
	const targetProject = item.targetProject?.trim() || null;
	if (item.profile && item.profile !== 'default') {
		return { profile: item.profile, targetProject, rationale: 'chosen at intake', error: null };
	}
	const parsed = ClassifyJson.safeParse(extractJsonObject(text));
	if (!parsed.success) {
		return {
			profile: null,
			targetProject,
			rationale: null,
			error: 'the classifier answered off-format — pick a profile'
		};
	}
	const p = parsed.data;
	const known = (key: string): key is ZeroshotProfile => (ZEROSHOT_PROFILES as readonly string[]).includes(key);
	const profile = p.profile && known(p.profile) ? p.profile : null;
	const inferredTarget =
		!targetProject && p.targetProject && isAbsolutePath(p.targetProject.trim()) ? p.targetProject.trim() : null;
	return {
		profile,
		targetProject: targetProject ?? inferredTarget,
		rationale: p.rationale?.trim() || null,
		error: profile ? null : `the classifier proposed "${p.profile ?? 'nothing'}" — pick a profile`
	};
}

export interface ClassifyDeps {
	/** A fresh, short-lived session (pi.ts createOneShotSession with the classify prompt). */
	createSession: () => Promise<PiSessionLike>;
	/** False when pi has no credentials. */
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
	/** Injected for tests; the ceiling on one classification. */
	timeoutMs?: number;
}

/** True when the item needs no model call: the profile was chosen at intake. */
export function isSettledAtIntake(item: ClassifyItem): boolean {
	return !!item.profile && item.profile !== 'default';
}

/**
 * Classify one item. Never throws: any trouble — no credentials, a spawn error, a timeout, an
 * off-format answer — yields the manual-pick proposal with the reason on it.
 */
export async function classifyProposal(item: ClassifyItem, deps: ClassifyDeps): Promise<ClassificationProposal> {
	if (isSettledAtIntake(item)) return parseProposal('', item);
	if (!(await deps.isReady())) {
		return {
			profile: null,
			targetProject: item.targetProject ?? null,
			rationale: null,
			error: deps.notAuthenticatedMessage
		};
	}

	let session: PiSessionLike;
	try {
		session = await deps.createSession();
	} catch (e) {
		return {
			profile: null,
			targetProject: item.targetProject ?? null,
			rationale: null,
			error: e instanceof ChatError ? e.message : e instanceof Error ? e.message : String(e)
		};
	}

	const timeoutMs = deps.timeoutMs ?? CLASSIFY_TIMEOUT_MS;
	try {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const timedOut = await Promise.race([
			// Literal request text: no slash commands, no prompt-template expansion.
			session.prompt(promptFor(item), { expandPromptTemplates: false }).then(() => false),
			new Promise<true>((resolve) => {
				timer = setTimeout(() => resolve(true), timeoutMs);
			})
		]).finally(() => clearTimeout(timer));
		if (timedOut) {
			await session.abort();
			return {
				profile: null,
				targetProject: item.targetProject ?? null,
				rationale: null,
				error: `pi did not answer within ${Math.round(timeoutMs / 1000)} s — pick a profile or try again`
			};
		}
		// Gotcha #6: a provider failure is recorded on the message, not thrown.
		const failed = [...session.messages].reverse().find((m) => m.role === 'assistant' && m.errorMessage);
		if (failed?.errorMessage) {
			return { profile: null, targetProject: item.targetProject ?? null, rationale: null, error: failed.errorMessage };
		}
		return parseProposal(session.getLastAssistantText() ?? '', item);
	} catch (e) {
		return {
			profile: null,
			targetProject: item.targetProject ?? null,
			rationale: null,
			error: e instanceof Error ? e.message : String(e)
		};
	} finally {
		session.dispose();
	}
}

function promptFor(item: ClassifyItem): string {
	return [
		`Title: ${item.title.trim()}`,
		`Target project at intake: ${item.targetProject ?? '(none)'}`,
		'',
		'The work item:',
		item.spec.trim()
	].join('\n');
}
