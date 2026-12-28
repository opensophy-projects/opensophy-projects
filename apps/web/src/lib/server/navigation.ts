import type { ContentItem } from '$lib/config/navigation';
import { contentSections } from '$lib/content/sections';

// Keep SVG paths in one cacheable file per section instead of serializing
// them in every HTML document and every client navigation response.
export function buildNavigation(section: string, items: ContentItem[]) {
	const ids = new Map<string, string>();
	const symbols: string[] = [];

	function compact({ icon, items, ...item }: ContentItem): ContentItem {
		const result: ContentItem = { ...item };
		if (icon) {
			const { body, width = 24, height = 24 } = icon;
			const viewBox = `0 0 ${String(width)} ${String(height)}`;
			const key = viewBox + body;
			let id = ids.get(key);
			if (!id) {
				id = `i${String(ids.size)}`;
				ids.set(key, id);
				symbols.push(`<symbol id="${id}" viewBox="${viewBox}">${body}</symbol>`);
			}
			result.iconHref = `/${section}/icons.svg#${id}`;
		}
		if (items) result.items = items.map(compact);
		return result;
	}

	const navigation = items.map(compact);
	return { navigation, svg: `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>` };
}

export const sectionNavigation = new Map(
	contentSections.map(({ id, navigation }) => [id, buildNavigation(id, navigation)])
);
