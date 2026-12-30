import { sveltekit } from '@sveltejs/kit/vite';
import kitConfig from './kit.config.ts';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { contentMeta } from './vite-plugins/content-meta.ts';

export default defineConfig({
	plugins: [contentMeta(), tailwindcss(), sveltekit(kitConfig)],
	// Group frequently shared client modules, keeping page-specific demos lazy.
	environments: {
		client: {
			build: {
				rolldownOptions: {
					output: {
						strictExecutionOrder: true,
						codeSplitting: {
							includeDependenciesRecursively: false,
							groups: [
								// Kit initializes the page payload before dynamically importing its runtime.
								{
									name: 'runtime',
									test: /\/node_modules\/(?:svelte\/src\/|clsx\/|@sveltejs\/kit\/src\/(?!runtime\/client\/(?:entry|payload)\.js))/
								},
								{ name: 'site', test: /\/src\/lib\/(config|stores)\// },
								// The theme toggle, icon renderer and class utilities are used across layouts.
								{ name: 'controls', test: /\/node_modules\/(?:@iconify\/svelte|tailwind-merge)\/|\/content\/ShellThemeToggle\.svelte|\/lib\/utils\/cn\.ts/ },
								{ name: 'controls', test: /\/node_modules\/@iconify-icons\/solar\//, minShareCount: 12 },
								{ name: 'markdown', test: /\/src\/lib\/components\/docs\/markdown\/(?!.*Chart|Katex)/ },
								{ name: 'navigation', test: /\/src\/lib\/(?:components\/content\/(?!search|ShellThemeToggle)|components\/docs\/(?:Mobile)?DocShareActions\.svelte)/ }
							]
						}
					}
				}
			}
		}
	},
	optimizeDeps: {
		exclude: ['@rollup/browser']
	},
	worker: {
		format: 'es'
	}
});
