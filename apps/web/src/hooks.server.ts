import { readFileSync } from 'node:fs';
import type { Handle } from '@sveltejs/kit/hooks';

// Вкладка браузера запрашивает favicon отдельно от картинок на странице.
// Для статической сборки используем копию маленького логотипа прямо в HTML.
const tabIcon = 'data:image/png;base64,' + readFileSync('static/logo-96.png').toString('base64');

// Постер электрического логотипа — главный визуальный элемент первого экрана.
// Его предзагрузка ставится в самое начало <head>, до скриптов и стилей,
// чтобы на медленной сети картинка не ждала в очереди за JS.
const HOME_PRELOAD = `<script>
(() => {
  let dark = false;
  try { dark = localStorage.getItem('docs-theme') === 'dark'; } catch {}
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.fetchPriority = 'high';
  link.href = dark ? '/logo-electric.webp' : '/logo-electric-light.webp';
  document.head.append(link);
})();
</script>`;

export const handle: Handle = async ({ event, resolve }) => {
	return resolve(event, {
		transformPageChunk: ({ html }) => {
			// Keep the app-shell fallback only when no route supplied a title.
			const fallback = '<title>Opensophy</title>';
			html = html.replace('%opensophy.icon%', tabIcon);
			const withoutFallback = html.replace(fallback, '');
			const headEnd = withoutFallback.indexOf('</head>');
			const head = headEnd === -1 ? withoutFallback : withoutFallback.slice(0, headEnd);
			const page = head.includes('<title>') ? withoutFallback : html;
			return event.url.pathname === '/'
				? page.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />${HOME_PRELOAD}`)
				: page;
		}
	});
};
