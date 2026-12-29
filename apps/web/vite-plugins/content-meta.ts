import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, relative, resolve, sep } from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import { parseContentSource } from '../src/lib/content/frontmatter.ts';

/**
 * Лёгкие метаданные страницы контента, которые попадают в клиентский бандл
 * вместо полного исходника `.svx`.
 */
export type ContentMeta = {
	title?: string;
	published?: string;
	coverTitle?: string;
	coverMotif?: number;
	coverImage?: string;
	icon?: string;
	categoryIcon?: string;
	name?: string;
	description?: string;
	keywords?: string;
	priority?: number;
	/** Заголовки документа вне блоков кода: [уровень, сырой текст]. */
	headings: [number, string][];
};

const VIRTUAL_ID = 'virtual:content-index';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const CONTENT_DIR = 'src/lib/content';

const require = createRequire(import.meta.url);
const iconCache = new Map<string, { width?: number; height?: number; body: string }>();

function extractHeadings(body: string): [number, string][] {
	const headings: [number, string][] = [];
	let inFence = false;

	for (const line of body.split(/\r?\n/)) {
		if (/^\s*(```|~~~)/.test(line)) {
			inFence = !inFence;
			continue;
		}
		if (inFence) continue;

		const match = /^( {0,3})(#{1,6})\s+(.+?)\s*$/.exec(line);
		if (match) headings.push([match[2].length, match[3]]);
	}

	return headings;
}

async function collectSvxFiles(dir: string): Promise<string[]> {
	const entries = await readdir(dir, { withFileTypes: true });
	const files = await Promise.all(
		entries.map(async (entry) => {
			const full = join(dir, entry.name);
			if (entry.isDirectory()) return collectSvxFiles(full);
			return entry.isFile() && entry.name.endsWith('.svx') ? [full] : [];
		})
	);
	return files.flat();
}

async function loadIcon(name: string) {
	const cached = iconCache.get(name);
	if (cached) return cached;

	const iconPath = require.resolve(`@iconify-icons/solar/${name}`);
	const source = await readFile(iconPath, 'utf8');
	const match = /^const data = (\{[\s\S]*\});\s*export default data;?\s*$/.exec(source.trim());
	if (!match) throw new Error(`Unsupported Solar icon module: ${iconPath}`);

	const data = JSON.parse(match[1]) as { width?: number; height?: number; body: string };
	iconCache.set(name, data);
	return data;
}

export function buildContentMeta(rawSource: string): ContentMeta {
	const { metadata, body } = parseContentSource(rawSource);
	return {
		title: metadata.title,
		published: metadata.published,
		coverTitle: metadata.coverTitle,
		coverMotif: metadata.coverMotif,
		coverImage: metadata.coverImage,
		icon: metadata.icon,
		categoryIcon: metadata.categoryIcon,
		name: metadata.name,
		description: metadata.description,
		keywords: metadata.keywords,
		priority: metadata.priority,
		headings: extractHeadings(body)
	};
}

/**
 * Собирает единый виртуальный индекс контента: frontmatter, заголовки и
 * данные иконок только использованных страниц. Вместо сотен отдельных
 * модулей `?meta` и `@iconify-icons/*` браузер получает один компактный модуль.
 */
export function contentMeta(): Plugin {
	let root = process.cwd();
	let contentDir = resolve(root, CONTENT_DIR);

	const invalidate = (server: ViteDevServer) => {
		const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
		if (mod) server.moduleGraph.invalidateModule(mod);
		server.ws.send({ type: 'full-reload' });
	};

	return {
		name: 'opensophy:content-meta',
		enforce: 'pre',
		configResolved(config) {
			root = config.root;
			contentDir = resolve(root, CONTENT_DIR);
		},
		resolveId(source) {
			if (source === VIRTUAL_ID) return RESOLVED_ID;
			return null;
		},
		async load(id) {
			if (id !== RESOLVED_ID) return null;

			const files = (await collectSvxFiles(contentDir)).sort();
			const icons = new Map<string, Awaited<ReturnType<typeof loadIcon>>>();
			const entries: string[] = [];

			for (const file of files) {
				this.addWatchFile(file);
				const source = await readFile(file, 'utf8');
				const meta = buildContentMeta(source);

				for (const key of ['icon', 'categoryIcon'] as const) {
					const name = meta[key];
					if (!name) continue;
					if (!/^[a-z0-9-]+$/.test(name)) {
						this.error(`Invalid Solar icon in ${file}: ${name}`);
					}
					if (!icons.has(name)) icons.set(name, await loadIcon(name));
				}

				const key = `/${relative(root, file).split(sep).join('/')}`;
				const fields = Object.entries(meta)
					.filter(([, value]) => value !== undefined)
					.map(([name, value]) => `${JSON.stringify(name)}:${JSON.stringify(value)}`);
				if (meta.icon) fields.push(`"iconData":__icons[${JSON.stringify(meta.icon)}]`);
				if (meta.categoryIcon) {
					fields.push(`"categoryIconData":__icons[${JSON.stringify(meta.categoryIcon)}]`);
				}
				entries.push(`${JSON.stringify(key)}:{${fields.join(',')}}`);
			}

			const iconEntries = [...icons.entries()].map(
				([name, data]) => `${JSON.stringify(name)}:${JSON.stringify(data)}`
			);

			return {
				code: [
					'const __icons = {',
					iconEntries.join(',\n'),
					'};',
					'export const contentMeta = {',
					entries.join(',\n'),
					'};'
				].join('\n'),
				map: { mappings: '' }
			};
		},
		configureServer(server) {
			const onStructureChange = (file: string) => {
				if (!file.endsWith('.svx')) return;
				if (!file.startsWith(contentDir + sep)) return;
				iconCache.clear();
				invalidate(server);
			};
			server.watcher.on('add', onStructureChange);
			server.watcher.on('unlink', onStructureChange);
			server.watcher.on('change', (file) => {
				if (!file.endsWith('.svx')) return;
				if (!file.startsWith(contentDir + sep)) return;
				iconCache.clear();
				invalidate(server);
			});
		}
	};
}
