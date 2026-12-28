import { defineConfig } from 'tsdown';

export default defineConfig({
	entry: ['src/*.ts'],
	format: ['esm'],
	dts: true,
	clean: true,
	fixedExtension: false,
	exports: {
		customExports() {
			return {
				'./*': {
					types: './dist/*.d.ts',
					import: './dist/*.js',
				},
				'./package.json': './package.json',
			};
		},
	},
});
