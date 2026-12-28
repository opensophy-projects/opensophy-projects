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

it('выносит повторяющиеся иконки в один SVG без дублирования в данных страницы', async () => {
	const { buildNavigation } = await import('$lib/server/navigation');
	const icon = { body: '<path d="M1 1L4 4"/>' };
	const child = { name: 'Child', slug: 'child', icon };
	const { svg, navigation } = buildNavigation('docs', [
		{ name: 'Parent', slug: 'parent', icon, items: [child] }
	]);
	expect(svg.match(/<symbol /g)).toHaveLength(1);
	expect(svg).toContain(icon.body);
	expect(navigation[0].iconHref).toBe('/docs/icons.svg#i0');
	expect(navigation[0].items?.[0].iconHref).toBe(navigation[0].iconHref);
	expect(JSON.stringify(navigation)).not.toContain('<path');
	expect(child.icon).toBe(icon);
});
