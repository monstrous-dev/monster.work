import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
	it('drops the empty values and joins the rest', () => {
		expect(cn('ui-btn', false, null, undefined, '', 'ui-btn-sm')).toBe('ui-btn ui-btn-sm');
	});

	it('flattens nested arrays and splits class strings into tokens', () => {
		expect(cn(['a  b', ['c']], 'd')).toBe('a b c d');
	});

	it('lets a later class of the same variant group win, in the earlier one’s place', () => {
		expect(cn('ui-btn', 'ui-btn-default', 'ui-btn-ghost', 'w-full')).toBe('ui-btn ui-btn-ghost w-full');
		expect(cn('ui-btn ui-btn-sm', 'ui-btn-lg')).toBe('ui-btn ui-btn-lg');
		expect(cn('ui-alert ui-alert-ok', 'ui-alert-destructive')).toBe('ui-alert ui-alert-destructive');
	});

	it('keeps classes from different groups and unknown classes untouched', () => {
		expect(cn('ui-badge ui-badge-tag', 'ui-btn-sm', 'ui-num', 'ui-badge-outline')).toBe(
			'ui-badge ui-badge-outline ui-btn-sm ui-num'
		);
	});
});
