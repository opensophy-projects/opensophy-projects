import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	buildSearchIndex,
	loadSearchIndex,
	searchContent,
	type ContentSearchEntry
} from '$lib/utils/search';
import {
	readControlValuesFromSearch,
	writeControlValuesToSearch
} from '$lib/components/docs/component-preview/url-state';
import type { ComponentPreviewControl } from '$lib/components/docs/component-preview/types';
import { getDefaultControlValue } from '$lib/components/docs/component-preview/types';
import { getLastModified } from '$lib/server/git-dates';
import {
	normalizeSourceText,
	readNormalizedTextContent,
	segmentText,
	splitGraphemes
} from '$lib/utils/text-utils';
import { fallbackVisuals } from '$lib/utils/servicesFallback';
import { GET as sitemap } from '../src/routes/sitemap.xml/+server';
import { GET as robots } from '../src/routes/robots.txt/+server';
import { GET as llms } from '../src/routes/llms.txt/+server';
import { GET as llmsFull } from '../src/routes/llms-full.txt/+server';
import {
	GET as raw,
	entries as rawEntries
} from '../src/routes/[section]/raw/[...slug]/+server';
import {
	entries as pageEntries,
	load as pageLoad
} from '../src/routes/[section]/[...slug]/+page.server';
import { load as layoutLoad } from '../src/routes/[section]/+layout.server';
import { handle } from '../src/hooks.server';
import { services } from '$lib/components/ui-registry/services';
import { siteConfig } from '$lib/config/site';
import { ContactsState } from '$lib/stores/contacts.svelte';
import { SearchState } from '$lib/stores/search.svelte';
import { themeStore } from '$lib/stores/theme.svelte';
import { packageManagerStore } from '$lib/stores/package-manager.svelte';

// Vitest's dev-server module IDs reject some valid filenames containing colons.
// Test HTTP routing with a deterministic raw document; the production build
// independently exercises the real eager content glob.
vi.mock('$lib/server/content-raw', () => ({
	getContentSectionRawSource: (section: string, slug: string) =>
		section === 'article' && slug === 'general'
			? '---\ntitle: Главная\n---\n## Knowledge base\n' +
				'A public article about DevSecOps and teamwork. '.repeat(3)
			: null
}));

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('search index', () => {
	it('indexes and deduplicates heading anchors, extracts plain text and retries failed requests', async () => {
		const source = [
			'---',
			'title: Docker Guide',
			'description: A Docker document',
			'---',
			'## Docker',
			'An **important** *Docker* _guide_ with [link](https://example.com), `command`, <b>HTML</b>.',
			'## Docker',
			'A second Docker explanation for an administrator.',
			'## Русский',
			'Long Russian heading content',
			'## Русский',
			'Another Russian heading content'
		].join('\n');
		const index = buildSearchIndex({
			'/src/lib/content/[N]Knowledge{article}/[C]Basics{intro}/[A]Guide{guide}.svx':
				source,
			'/not-a-content-file.svx': 'ignore'
		});
		expect(index.find((i) => i.matchType === 'title')?.title).toBe(
			'Docker Guide'
		);
		const headings = index.filter((i) => i.matchType === 'heading');
		expect(headings.map((i) => i.anchor)).toEqual([
			'#docker',
			'#docker-1',
			'#section-1',
			'#section-2'
		]);
		expect(
			index.find(
				(i) => i.matchType === 'content' && i.content?.includes('important')
			)?.content
		).toContain('important Docker guide');
		const registry: ContentSearchEntry = {
			title: 'Docker widget',
			slug: '/components/docker',
			source: 'registry',
			matchType: 'title',
			score: 0
		};
		const fetch = vi
			.fn()
			.mockResolvedValueOnce(new Response('', { status: 500 }))
			.mockResolvedValueOnce(
				new Response(JSON.stringify([...index, registry]))
			);
		vi.stubGlobal('fetch', fetch);
		expect(await loadSearchIndex()).toBe(false);
		const pending = loadSearchIndex();
		expect(loadSearchIndex()).toBe(pending);
		expect(await pending).toBe(true);
		expect(fetch).toHaveBeenCalledTimes(2);
		expect(searchContent('')).toEqual([]);
		expect(searchContent('does not exist')).toEqual([]);
		const results = searchContent('Docker', undefined, 'docs');
		expect(results[0].matchType).toBe('title');
		expect(results.some((r) => r.matchType === 'heading')).toBe(true);
		expect(
			searchContent('important', undefined, 'docs').some((r) =>
				r.snippet?.includes('important')
			)
		).toBe(true);
		expect(searchContent('Docker', undefined, 'registry')).toHaveLength(1);
		expect(
			searchContent('Docker', undefined, 'global').some(
				(r) => r.slug === registry.slug
			)
		).toBe(true);
	});
});

describe('public content endpoints', () => {
	// Static handlers ignore the RequestEvent. Pass a minimal typed fixture at that integration boundary.
	const event = (params: object = {}) =>
		({ params, url: new URL('https://example.test/article/general') });
	it('generates canonical sitemap, robots and machine-readable documentation', async () => {
		const sitemapResponse =
			await sitemap(event() as Parameters<typeof sitemap>[0]);
		expect(sitemapResponse.headers.get('content-type')).toContain(
			'application/xml'
		);
		const xml = await sitemapResponse.text();
		expect(xml).toContain('/article/general');
		expect(xml).toContain('<lastmod>');
		expect(xml).not.toContain('undefined');
		expect(xml.match(/<loc>[^<]+<\/loc>/g)?.length).toBeGreaterThan(10);
		expect(
			(await robots(event() as Parameters<typeof robots>[0])).headers.get(
				'content-type'
			)
		).toContain('text/plain');
		const llmsText = await (
			await llms(event() as Parameters<typeof llms>[0])
		).text();
		expect(llmsText).toContain('/article/general');
		expect(llmsText).toContain('Raw Markdown');
		const catalog = llmsText.split('## Услуги')[1].split('## Продукты')[0];
		for (const { title, description } of services) {
			expect(catalog).toContain(`- ${title}. ${description}`);
		}
		expect(catalog).toContain('Стоимость по договорённости');
		expect(catalog).not.toMatch(/₽|по запросу|blackbox|пентест/i);
		for (const path of ['/service-policy', '/data-policy']) {
			expect(llmsText).toContain(siteConfig.url + path);
		}
		const full = await (
			await llmsFull(event() as Parameters<typeof llmsFull>[0])
		).text();
		expect(full).toContain('/article/general');
		expect(full).toContain('Источник:');
	});
	it('serves existing documentation with noindex and rejects nonexistent documents', async () => {
		const good = await raw(
			event({ section: 'article', slug: 'general' }) as Parameters<typeof raw>[0]
		);
		expect(good.status).toBe(200);
		expect(good.headers.get('x-robots-tag')).toBe('noindex, nofollow');
		expect((await good.text()).length).toBeGreaterThan(100);
		expect(() =>
			raw(
				event({
					section: 'article',
					slug: 'not-a-real-article'
				}) as Parameters<typeof raw>[0]
			)
		).toThrow();
		expect(() =>
			raw(
				event({
					section: 'unknown',
					slug: 'general'
				}) as Parameters<typeof raw>[0]
			)
		).toThrow();
		expect(rawEntries()).toContainEqual({
			section: 'article',
			slug: 'general'
		});
		expect(pageEntries()).toContainEqual({
			section: 'article',
			slug: 'general'
		});
	});
	it('loads route metadata and checks the not-found path', async () => {
		const metadata = await layoutLoad(
			event({ section: 'article' }) as Parameters<typeof layoutLoad>[0]
		);
		expect(metadata).toMatchObject({ sectionId: 'article', slug: 'general' });
		expect(() =>
			layoutLoad(
				event({ section: 'invalid' }) as Parameters<typeof layoutLoad>[0]
			)
		).toThrow();
		const loadPage = (slug: string) =>
			pageLoad(event({ section: 'article', slug }) as Parameters<typeof pageLoad>[0]);
		expect(await loadPage('general')).toMatchObject({
			source: expect.stringContaining('{general}.svx')
		});
		expect(() => loadPage('missing')).toThrow(expect.objectContaining({ status: 404 }));
		expect(() => loadPage('')).toThrow(expect.objectContaining({ status: 302 }));
	});
	it('preserves canonical SEO title and homepage preload', async () => {
		const html =
			'<head><meta charset="utf-8" /><title>Opensophy</title><title>Article</title></head>';
		const resolver = vi.fn<Parameters<typeof handle>[0]['resolve']>(
			async (_event, opts) =>
				new Response(await opts?.transformPageChunk?.({ html, done: true }))
		);
		const res = await handle({
			event: { url: new URL(siteConfig.url) } as Parameters<
				typeof handle
			>[0]['event'],
			resolve: resolver
		});
		const rendered = await res.text();
		expect(rendered).not.toContain('<title>Opensophy</title>');
		expect(rendered).toContain('<title>Article</title>');
		expect(rendered).toContain('logo-electric.webp');
		expect(rendered).not.toContain('logo-electric-light.webp');
	});
	it('falls back to a real ISO date when git history has no file', () => {
		expect(Number.isFinite(Date.parse(getLastModified('/no/such/file')))).toBe(
			true
		);
		expect(
			Number.isFinite(
				Date.parse(getLastModified('/src/app.html', '/src/lib/config/site.ts'))
			)
		).toBe(true);
	});
});

describe('UI state compatibility', () => {
	const controls: ComponentPreviewControl[] = [
		{ name: 'enabled', label: 'Enabled', type: 'boolean' },
		{ name: 'amount', label: 'Amount', type: 'number', min: 2, max: 10 },
		{
			name: 'size',
			label: 'Size',
			type: 'select',
			options: [
				{ label: 'Small', value: 's' },
				{ label: 'Large', value: 'l' }
			]
		},
		{ name: 'text', label: 'Text', type: 'text' },
		{ name: 'color', label: 'Color', type: 'color' },
		{ name: 'file', label: 'File', type: 'file' }
	];
	it('round trips URL values, bounds numbers, and never includes selected files', () => {
		expect(
			readControlValuesFromSearch(
				controls,
				'?enabled=true&amount=100&size=l&text=hello&color=red&file=private'
			)
		).toEqual({
			enabled: true,
			amount: 10,
			size: 'l',
			text: 'hello',
			color: 'red',
			file: ''
		});
		expect(
			readControlValuesFromSearch(
				controls,
				'?enabled=invalid&amount=bad&size=unknown'
			)
		).toEqual({
			enabled: false,
			amount: 2,
			size: 's',
			text: '',
			color: '#f43f5e',
			file: ''
		});
		expect(
			writeControlValuesToSearch(
				controls,
				{ enabled: false, amount: 7, file: 'private' },
				'?file=private&other=1&enabled=true'
			)
		).toBe('?other=1&amount=7');
		expect(
			getDefaultControlValue({
				type: 'number',
				name: 'n',
				label: 'N',
				defaultValue: 5
			})
		).toBe(5);
	});
	it('maintains theme, package manager, contact and search state', () => {
		const previousTheme = themeStore.current;
		themeStore.set('dark');
		expect(themeStore.isDark).toBe(true);
		themeStore.toggle();
		expect(themeStore.current).toBe('light');
		themeStore.set(previousTheme);
		const previousManager = packageManagerStore.active;
		packageManagerStore.active = 'pnpm';
		expect(packageManagerStore.active).toBe('pnpm');
		packageManagerStore.active = previousManager;
		const search = new SearchState();
		search.open('docs');
		expect(search.isOpen).toBe(true);
		expect(search.consumeInitialMode()).toBe('docs');
		expect(search.consumeInitialMode()).toBeNull();
		search.close();
		expect(search.isOpen).toBe(false);
		search.toggle();
		expect(search.isOpen).toBe(true);
		const contacts = new ContactsState();
		contacts.open();
		expect(contacts.isOpen).toBe(true);
		contacts.toggle();
		expect(contacts.isOpen).toBe(false);
		contacts.close();
	});
	it('normalizes text and provides complete fallback SVGs', () => {
		expect(normalizeSourceText('a\r\nb\rc')).toBe('a\nb\nc');
		expect(readNormalizedTextContent(document.createTextNode('a\r\nb'))).toBe(
			'a\nb'
		);
		expect(readNormalizedTextContent(null)).toBe('');
		expect(splitGraphemes('a😀')).toEqual(['a', '😀']);
		expect(segmentText('hello world').map((t) => t.kind)).toEqual([
			'text',
			'whitespace',
			'text'
		]);
		expect(segmentText('')).toEqual([]);
		for (const svg of Object.values(fallbackVisuals))
			expect(decodeURIComponent(svg)).toContain('<svg');
	});
});
