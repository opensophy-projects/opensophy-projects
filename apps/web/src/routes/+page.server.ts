import { coverFor } from '$lib/content/publication-cover';
import { getContentSectionManifest, getContentSectionSourcePath } from '$lib/content/sections';
import { contentMeta } from 'virtual:content-index';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const articles = getContentSectionManifest('article')
		.flatMap(({ slug, name }) => {
			const path = getContentSectionSourcePath('article', slug);
			const meta = path && contentMeta[path];
			if (!meta || typeof meta.published !== 'string') return [];
			return [{
				href: `/article/${slug}`,
				title: name,
				coverTitle: typeof meta.coverTitle === 'string' ? meta.coverTitle : name,
				cover: coverFor(slug, meta.coverMotif),
				image: typeof meta.coverImage === 'string' ? meta.coverImage : undefined,
				published: meta.published
			}];
		})
		.sort((a, b) => b.published.localeCompare(a.published))
		.slice(0, 6);
	return { articles };
};
