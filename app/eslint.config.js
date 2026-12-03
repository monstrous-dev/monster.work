import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

// ESLint 9 flat config (stack prefs §18). Prettier owns formatting — tabs, single quotes, no
// trailing commas (.prettierrc) — so every conflicting style rule is turned off at the end.
export default ts.config(
	{ ignores: ['build/', '.svelte-kit/', 'package-lock.json'] },
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// SvelteKit's app.d.ts skeleton declares App.Locals / PageData as empty interfaces on purpose.
			'@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'always' }]
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: {
			parserOptions: { parser: ts.parser }
		}
	},
	prettier,
	...svelte.configs.prettier
);
