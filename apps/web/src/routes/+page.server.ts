import { getContentSectionManifest, getContentSectionSourcePath } from '$lib/content/sections';
import { contentMeta } from 'virtual:content-index';
import type { PageServerLoad } from './$types';

// A stable seed keeps new covers independent of publication order and rebuilds.
function coverFor(slug: string, saved: unknown) {
	if (typeof saved === 'number' && Number.isInteger(saved) && saved >= 0 && saved < 10) {
		return { motif: saved, angle: 0 };
	}
	let seed = 2166136261;
	for (const char of slug) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
	return { motif: seed % 10, angle: ((seed >>> 8) % 13) - 6 };
}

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
