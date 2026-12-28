import { describe, it, expect } from 'vitest';
import { getCustomPage, customPages } from '$lib/content/custom-pages';

describe('getCustomPage', () => {
	it('возвращает null для отсутствующей страницы', () => {
		expect(getCustomPage('docs', 'missing')).toBeNull();
	});

	it('возвращает null при пустом массиве customPages', () => {
		expect(customPages).toEqual([]);
		expect(getCustomPage('any', 'any')).toBeNull();
	});
});

it('передаёт в браузер только ссылку на источник или признак отдельного компонента', async () => {
	const { load: resolvePage } = await import('../src/routes/[section]/[...slug]/+page.server');
	const { load: loadPage } = await import('../src/routes/[section]/[...slug]/+page');
	const params = { section: 'docs', slug: 'test-custom-page' };
	const component = () => ({});
	customPages.push({ ...params, component });
	try {
		const data = await resolvePage({ params } as Parameters<typeof resolvePage>[0]);
		expect(data).toEqual({ source: null });
		const load = (source: string | null) =>
			loadPage({ params, data: { source } } as Parameters<typeof loadPage>[0]);
		expect(await load(null)).toEqual({ component, slug: params.slug });
		await expect(load('/missing.svx')).rejects.toMatchObject({ status: 404 });
	} finally {
		customPages.pop();
	}
});
