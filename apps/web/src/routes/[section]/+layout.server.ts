import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import {
	getContentSectionConfig,
	getContentSectionItemBySlug,
	getContentSectionLinks,
	getContentSectionRawHref,
	getContentSectionAdjacentItems,
	getContentSectionMetadata,
	getContentSectionSlug,
	getContentSectionTocHeadings,
	getContentSectionUiConfig
} from '$lib/content/sections';
import { sectionNavigation } from '$lib/server/navigation';
import { resolveTocSelector } from '$lib/config/content-ui';

export const prerender = true;

export const load: LayoutServerLoad = ({ params, url }) => {
	const sectionId = params.section;

	const section = sectionNavigation.get(sectionId);
	if (!section) {
		error(404, 'Section not found');
	}

	const slug = getContentSectionSlug(sectionId, url.pathname);
	const { previous, next } = getContentSectionAdjacentItems(sectionId, slug);
	const metadata = getContentSectionMetadata(sectionId, url.pathname);
	const sectionUi = getContentSectionUiConfig(sectionId);
	const tocSelector = resolveTocSelector(sectionUi.toc, slug);
	const tocHeadings = getContentSectionTocHeadings(sectionId, slug, tocSelector);

	const { label } = getContentSectionConfig(sectionId);

	return {
		sectionId,
		label,
		navigation: section.navigation,
		sectionUi,
		sectionLinks: getContentSectionLinks(),
		currentDoc: getContentSectionItemBySlug(sectionId, slug),
		rawPath: metadata ? getContentSectionRawHref(sectionId, slug) : null,
		slug,
		metadata,
		tocHeadings,
		previousDoc: previous,
		nextDoc: next
	};
};
