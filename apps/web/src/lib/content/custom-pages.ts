import type { Component } from 'svelte';

export type CustomPageDefinition = {
	section: string;
	slug: string;
	component: Component;
	title?: string;
	description?: string;
};

export const customPages: CustomPageDefinition[] = [];

/**
 * Sections that already have a standalone landing page at `/<section>` outside
 * the content layout. Their root URL must not be prerendered as a redirect to
 * the first content page, otherwise the landing page would be overwritten.
 *
 * For these sections the dropdown link points at the first content page
 * (`/<section>/<slug>`), so clicking the section opens the content directly
 * instead of the landing page.
 */
export const standaloneSectionRoots = new Set<string>(['nginxions', 'components']);

export function getCustomPage(section: string, slug: string) {
	return customPages.find((page) => page.section === section && page.slug === slug) ?? null;
}
