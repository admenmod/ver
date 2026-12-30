import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';

export default [
	{
		ignores: ['dist/**', 'node_modules/**', 'public/**'],
	},
	...tseslint.configs.recommended,
	{
		files: ['**/*.vue'],
		languageOptions: {
			parserOptions: {
				parser: tseslint.parser,
				ecmaVersion: 'latest',
				sourceType: 'module',
				ecmaFeatures: { jsx: true },
			},
		},
	},
	{
		plugins: {
			'@stylistic': stylistic,
		},
		rules: {
			'@stylistic/semi': ['error', 'always'],
			'@stylistic/indent': ['error', 'tab'],
			'@stylistic/quotes': ['error', 'single', {
				avoidEscape: true,
				allowTemplateLiterals: 'always'
			}],
			'@stylistic/keyword-spacing': ['error', {
				before: true,
				after: true,
				overrides: {
					for: { after: false },
					if: { after: false },
					while: { after: false },
					switch: { after: false },
					catch: { after: false },
				},
			}],

			'no-console': 'warn',
			'no-unused-vars': 'off',
			'prefer-const': 'warn',
			'prefer-spread': 'off',
			'@typescript-eslint/no-namespace': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-this-alias': 'off',
			'@typescript-eslint/ban-ts-comment': 'off',
			'@typescript-eslint/no-empty-object-type': 'warn',
			'@typescript-eslint/no-unused-expressions': 'warn',
			'@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
		},
	},
];
