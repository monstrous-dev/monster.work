import type { AgentSessionEvent } from '@earendil-works/pi-coding-agent'; // types only — erased at runtime
import { DatabaseSync } from 'node:sqlite';
import { vi } from 'vitest';
import { migrate } from '$lib/server/db';
import type { PiSessionLike } from '$lib/server/chat';

/** A private in-memory database with the schema applied — every server-core test gets its own. */
export function freshDb(): DatabaseSync {
	const d = new DatabaseSync(':memory:');
	migrate(d);
	return d;
}

// ——— A stand-in for a pi AgentSession ———
// The bridge only talks to PiSessionLike, so tests drive turns with this instead of the SDK: no
// real session, no provider, no network. It follows pi's contract — prompt() emits events to the
// subscriber and appends the finished messages — and records what was done to it.

/** A text delta in pi's event shape. */
export function deltaEvent(text: string): AgentSessionEvent {
	return {
		type: 'message_update',
		assistantMessageEvent: { type: 'text_delta', delta: text }
	} as unknown as AgentSessionEvent;
}

function textOf(content: unknown): string {
	if (typeof content === 'string') return content;
	if (!Array.isArray(content)) return '';
	return content
		.filter((b) => !!b && typeof b === 'object' && b.type === 'text' && typeof b.text === 'string')
		.map((b) => b.text)
		.join('');
}

const hasText = (content: unknown): boolean => textOf(content).trim() !== '';

export class FakePiSession implements PiSessionLike {
	messages: Array<{ role: string; content: unknown; stopReason?: string; errorMessage?: string }> = [];
	/** 'subscribe' / 'prompt' / 'abort' in the order they happened. */
	calls: string[] = [];
	prompts: Array<
		[string, { expandPromptTemplates?: boolean; streamingBehavior?: 'steer' | 'followUp' } | undefined]
	> = [];
	unsubscribed = 0;
	aborted = 0;
	dispose = vi.fn();
	/** The session file the walk's receipt should name (tests point it at a fixture). */
	sessionFile = '';
	/** What prompt() does. Default: one complete answer. */
	run: (emit: (event: AgentSessionEvent) => void) => void | Promise<void> = (emit) => {
		emit(deltaEvent('Hello.'));
		this.finish('Hello.');
	};
	private listener: ((event: AgentSessionEvent) => void) | null = null;

	subscribe(listener: (event: AgentSessionEvent) => void): () => void {
		this.calls.push('subscribe');
		this.listener = listener;
		return () => {
			this.listener = null;
			this.unsubscribed++;
		};
	}

	async prompt(
		text: string,
		options?: { expandPromptTemplates?: boolean; streamingBehavior?: 'steer' | 'followUp' }
	): Promise<void> {
		this.calls.push('prompt');
		this.prompts.push([text, options]);
		await this.run((event) => this.listener?.(event));
	}

	/**
	 * What pi does at message_end: the user's message and the assistant's reply join the context —
	 * a reply is an array of blocks; a failed one has none and carries the reason instead.
	 */
	finish(text: string, errorMessage?: string): void {
		this.messages.push(
			{ role: 'user', content: 'q' },
			{
				role: 'assistant',
				content: text ? [{ type: 'text', text }] : [],
				stopReason: errorMessage ? 'error' : 'stop',
				errorMessage
			}
		);
	}

	emit(event: AgentSessionEvent): void {
		this.listener?.(event);
	}

	/** Like pi (#12119): the last reply that ended normally, skipping a failed or aborted one. */
	getLastAssistantText(): string | undefined {
		const last = [...this.messages]
			.reverse()
			.find((m) => m.role === 'assistant' && (m.stopReason === 'stop' || hasText(m.content)));
		return last ? textOf(last.content) || undefined : undefined;
	}

	async abort(): Promise<void> {
		this.calls.push('abort');
		this.aborted++;
	}
}

/**
 * A fake that mirrors pi's real prompt contract: a prompt that lands while another turn is still
 * in flight REJECTS with the exact error the runner must never settle a run with. Where plain
 * FakePiSession accepts overlapping prompts silently, this one makes a double-prompt visible —
 * the regression test for the graph walk's concurrent worker executions hangs off it.
 */
export class BusyAwarePiSession extends FakePiSession {
	private inFlight = 0;

	async prompt(
		text: string,
		options?: { expandPromptTemplates?: boolean; streamingBehavior?: 'steer' | 'followUp' }
	): Promise<void> {
		if (this.inFlight > 0) {
			throw new Error("Agent is already processing. Specify streamingBehavior ('steer' or 'followUp') to queue the message.");
		}
		this.inFlight++;
		try {
			await super.prompt(text, options);
		} finally {
			this.inFlight--;
		}
	}
}
