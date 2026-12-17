import { describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_KEY, getDefaultModel, parseModelRef, resolveRunModel, setDefaultModel } from './model-settings';
import { freshDb } from './testing';

// The agent's model settings: one stored default (`provider/id` or nothing) plus the precedence
// the pi runner applies — the work type's pick wins, then the default, then pi chooses itself.

describe('parseModelRef — the `provider/id` reference format', () => {
	it('accepts a provider and a model id, and normalizes surrounding whitespace', () => {
		expect(parseModelRef('zai/glm-5.3-flash')).toBe('zai/glm-5.3-flash');
		expect(parseModelRef('  anthropic/claude-opus-4 ')).toBe('anthropic/claude-opus-4');
		expect(parseModelRef('openai/gpt/o3')).toBe('openai/gpt/o3'); // the id may carry slashes
	});

	it('the empty option is null — that is the "pi default (no override)" write path', () => {
		expect(parseModelRef(null)).toBeNull();
		expect(parseModelRef(undefined)).toBeNull();
		expect(parseModelRef('')).toBeNull();
		expect(parseModelRef('   ')).toBeNull();
	});

	it('a string that is not provider/id is null, never an error', () => {
		expect(parseModelRef('no-slash')).toBeNull();
		expect(parseModelRef('/leading')).toBeNull();
		expect(parseModelRef('trailing/')).toBeNull();
		expect(parseModelRef('has space/id')).toBeNull();
		expect(parseModelRef(42)).toBeNull();
	});
});

describe('the default model setting', () => {
	it('round-trips through the settings table', () => {
		const d = freshDb();
		expect(getDefaultModel(d)).toBeNull(); // unset is the pi default
		expect(setDefaultModel('zai/glm-5.3-flash', d)).toBe('zai/glm-5.3-flash');
		expect(getDefaultModel(d)).toBe('zai/glm-5.3-flash');
	});

	it('null (or anything unparsable) clears it — the empty option is an honest write', () => {
		const d = freshDb();
		setDefaultModel('zai/glm-5.3-flash', d);
		setDefaultModel(null, d);
		expect(getDefaultModel(d)).toBeNull();
		setDefaultModel('zai/glm-5.3-flash', d);
		setDefaultModel('garbage', d); // unparsable normalizes to null, the store keeps ''
		expect(getDefaultModel(d)).toBeNull();
	});

	it('a row from another feature never leaks in as a model', () => {
		const d = freshDb();
		d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(DEFAULT_MODEL_KEY, 3);
		expect(getDefaultModel(d)).toBeNull();
	});
});

describe('resolveRunModel — type > settings > none', () => {
	it('the work type pick wins', () => {
		expect(resolveRunModel('prov/type-model', 'prov/settings-model')).toBe('prov/type-model');
	});

	it('an inheriting type falls to the app default', () => {
		expect(resolveRunModel(null, 'prov/settings-model')).toBe('prov/settings-model');
		expect(resolveRunModel(undefined, 'prov/settings-model')).toBe('prov/settings-model');
	});

	it('nothing set: null — pi chooses as it always has', () => {
		expect(resolveRunModel(null, null)).toBeNull();
		expect(resolveRunModel(undefined, undefined)).toBeNull();
	});
});
