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
 */
export const standaloneSectionRoots = new Set<string>(['nginxions']);

export function getCustomPage(section: string, slug: string) {
	return customPages.find((page) => page.section === section && page.slug === slug) ?? null;
}
