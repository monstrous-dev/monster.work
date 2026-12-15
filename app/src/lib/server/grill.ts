import { z } from 'zod';
import { ChatError, type PiSessionLike } from '$lib/server/chat';
import { PI_NOT_AUTHENTICATED } from '$lib/types';
import { describeZodIssues } from '$lib/server/validation';

// ——— Intake grilling (ADR-0020) ———
// "Grill it first": a rough request goes through a short-lived pi session whose only job is to
// name what is missing. Synchronous JSON — a few seconds, one request, no stream. The session is
// in-memory and disposed as soon as it answered; nothing is persisted until the item is filed.

/** The same spec limits as the intake contract, so anything that can be filed can be grilled. */
export const GrillInput = z.object({
	spec: z.string().min(10, 'spec needs at least 10 characters').max(20_000),
	title: z.string().trim().max(200).optional(),
	/** The chosen target project (name or path), so the grilling can bring its composition context. */
	targetProject: z.string().trim().max(500).optional()
});

/** Three to five questions, each one answerable line. */
export const GrillQuestions = z.array(z.string().trim().min(1).max(500)).min(3).max(5);

/** The JSON array inside a model answer — tolerant of a stray code fence or a line of prose. */
export function extractJsonArray(text: string): unknown {
	const stripped = text.replace(/```(?:json)?/gi, '');
	const start = stripped.indexOf('[');
	const end = stripped.lastIndexOf(']');
	if (start === -1 || end < start) return undefined;
	try {
		return JSON.parse(stripped.slice(start, end + 1));
	} catch {
		return undefined;
	}
}

export interface GrillDeps {
	/** A fresh, short-lived session (pi.ts createGrillSession); the suffix extends its system prompt. */
	createSession: (systemSuffix?: string) => Promise<PiSessionLike>;
	/** False when pi has no credentials. */
	isReady: () => Promise<boolean>;
	notAuthenticatedMessage: string;
	/** Injected for tests; the ceiling on one grilling. */
	timeoutMs?: number;
	/** The SFE tool's context for this request (route adds it; absent in the pure default path). */
	sfe?: (input: { spec: string; title?: string; targetProject?: string }) => GrillSfeContext | null;
}

/** What the SFE tool adds to one grilling: whether it will auto-assign, and the map as context. */
export interface GrillSfeContext {
	/** True = the SFE tool is on: the item will be auto-assigned; do not ask SFE questions. */
	enabled: boolean;
	/** Extra system-prompt lines (how SFE should be handled in the questions). */
	instruction: string;
	/** Extra user-message lines (the project's composition map, when one exists). */
	context: string;
}

export type GrillOutcome =
	{ ok: true; questions: string[] } | { ok: false; status: number; error: string; code?: string };

/** A grilling that takes longer than this is abandoned (the request is synchronous). */
export const GRILL_TIMEOUT_MS = 60_000;

/** Grill a rough request: validate, ask pi, parse 3–5 questions out of the answer. Never throws. */
export async function grillSpec(body: unknown, deps: GrillDeps): Promise<GrillOutcome> {
	const parsed = GrillInput.safeParse(body);
	if (!parsed.success) return { ok: false, status: 400, error: describeZodIssues(parsed.error.issues) };
	if (!(await deps.isReady())) {
		return { ok: false, status: 503, error: deps.notAuthenticatedMessage, code: PI_NOT_AUTHENTICATED };
	}

	const sfe = deps.sfe?.(parsed.data) ?? null;
	let session: PiSessionLike;
	try {
		session = await deps.createSession(sfe?.instruction);
	} catch (e) {
		return {
			ok: false,
			status: e instanceof ChatError ? e.status : 500,
			error: e instanceof Error ? e.message : String(e),
			code: e instanceof ChatError ? e.code : undefined
		};
	}

	const timeoutMs = deps.timeoutMs ?? GRILL_TIMEOUT_MS;
	try {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const timedOut = await Promise.race([
			// Literal request text: no slash commands, no prompt-template expansion.
			session.prompt(promptFor(parsed.data, sfe?.context), { expandPromptTemplates: false }).then(() => false),
			new Promise<true>((resolve) => {
				timer = setTimeout(() => resolve(true), timeoutMs);
			})
		]).finally(() => clearTimeout(timer));
		if (timedOut) {
			await session.abort();
			return {
				ok: false,
				status: 504,
				error: `pi did not answer within ${Math.round(timeoutMs / 1000)} s — try again`
			};
		}

		const text = session.getLastAssistantText() ?? '';
		const questions = GrillQuestions.safeParse(extractJsonArray(text));
		if (!questions.success) {
			// Gotcha #6: a provider failure is recorded on the message, not thrown.
			const last = [...session.messages].reverse().find((m) => m.role === 'assistant');
			return {
				ok: false,
				status: 502,
				error: last?.errorMessage ?? 'pi answered, but not with 3–5 questions as a JSON array — try again'
			};
		}
		return { ok: true, questions: questions.data };
	} catch (e) {
		return { ok: false, status: 502, error: e instanceof Error ? e.message : String(e) };
	} finally {
		session.dispose();
	}
}

function promptFor(input: { spec: string; title?: string | undefined }, context?: string): string {
	const head = input.title ? `Title: ${input.title.trim()}\n\n` : '';
	const base = `${head}${input.spec.trim()}`;
	return context ? `${base}\n\n${context.trim()}` : base;
}
