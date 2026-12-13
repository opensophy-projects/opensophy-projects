import { expect, it } from 'vitest';
import type { ContentItem } from '$lib/config/navigation';
import { contentSections, getContentSectionConfig } from '$lib/content/sections';

it('загружает локальные иконки Solar для статей и групп', () => {
	function checkItems(items: ContentItem[]) {
		for (const item of items) {
			expect(item.icon?.body, item.name).toBeTruthy();
			if (item.items) checkItems(item.items);
		}
	}
	expect(contentSections.length).toBeGreaterThan(0);
	for (const section of contentSections) checkItems(section.navigation);
});

it('сохраняет порядок разделов NginxionS без номеров в названиях', () => {
	const groups = getContentSectionConfig('nginxions').navigation;
	expect(groups.map((group) => group.slug)).toEqual([
		'intro', 'install', 'interface-account', 'panel', 'reference', 'operations', 'security', 'developer'
	]);
	for (const group of groups) expect(group.name).not.toMatch(/^\d+\./);
});
