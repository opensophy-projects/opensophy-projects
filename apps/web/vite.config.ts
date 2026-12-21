import { sveltekit } from '@sveltejs/kit/vite';
import kitConfig from './kit.config.ts';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { contentMeta } from './vite-plugins/content-meta.ts';

export default defineConfig({
	plugins: [contentMeta(), tailwindcss(), sveltekit(kitConfig)],
	optimizeDeps: {
		exclude: ['@rollup/browser']
	},
	worker: {
		format: 'es'
	}
});
