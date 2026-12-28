import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { getCustomPage } from '$lib/content/custom-pages';
import type { ContentModule } from '$lib/content/sections';

const modules = import.meta.glob<ContentModule>('/src/lib/content/**/*.{svx,svelte}');

export const load: PageLoad = async ({ data, params }) => {
	const { section, slug } = params;
	const component = data.source
		? (await modules[data.source]?.())?.default
		: getCustomPage(section, slug)?.component;

	if (!component) error(404, 'Page not found');
	return { component, slug };
};
