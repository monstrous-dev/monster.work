import { describe, expect, it } from 'vitest';
import type { ZodIssue } from 'zod';
import { describeZodIssues } from './validation';

const issue = (path: (string | number)[], message: string): ZodIssue =>
	({
		code: 'custom',
		path,
		message
	}) as ZodIssue;

describe('describeZodIssues — the one 400 message format', () => {
	it('leads with the field path, dot-joined', () => {
		expect(describeZodIssues([issue(['spec', 'title'], 'too short')])).toBe('spec.title: too short');
	});

	it('uses numeric path segments as-is', () => {
		expect(describeZodIssues([issue(['items', 0, 'text'], 'required')])).toBe('items.0.text: required');
	});

	it('drops the path for root-level issues', () => {
		expect(describeZodIssues([issue([], 'body must be an object')])).toBe('body must be an object');
	});

	it('joins multiple issues with "; "', () => {
		expect(describeZodIssues([issue(['title'], 'too short'), issue([], 'not JSON')])).toBe(
			'title: too short; not JSON'
		);
	});

	it('returns an empty string for no issues', () => {
		expect(describeZodIssues([])).toBe('');
	});
});
