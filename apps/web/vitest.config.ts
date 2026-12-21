import { fileURLToPath } from 'node:url';
import { sveltekit } from '@sveltejs/kit/vite';
import kitConfig from './kit.config.ts';
import { defineConfig } from 'vitest/config';
import { contentMeta } from './vite-plugins/content-meta.ts';

export default defineConfig({
	plugins: [contentMeta(), sveltekit(kitConfig)],
	test: {
		include: ['tests/**/*.test.ts'],
		environment: 'happy-dom',
		coverage: {
			provider: 'v8',
			reporter: [
				[
					'lcov',
					{ projectRoot: fileURLToPath(new URL('../..', import.meta.url)) }
				],
				'text-summary'
			],
			reportsDirectory: 'coverage',
			include: ['src/**/*.ts'],
			exclude: [
				'src/lib/content/**',
				'src/lib/**/*.svelte'
			]
		}
	}
});
