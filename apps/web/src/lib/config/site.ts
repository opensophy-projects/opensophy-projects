/**
 * Canonical site-level metadata shared across SEO tags, manifests, and feeds.
 * Update these values when using the docs template for a new project.
 */
export const siteConfig = {
	/** Primary site name used in titles and Open Graph site fields. */
	name: 'opensophy',
	/** Compact site name for environments with strict length limits. */
	shortName: 'opensophy',
	/** Public canonical URL used to build absolute links. */
	url: 'https://opensophy.com',
	/** Default SEO description for the homepage. */
	description:
		'Opensophy — мастерская DevSecOps Даниила Кулешова. Внедряю проверки в CI/CD, защищаю инфраструктуру и цепочку поставок ПО, автоматизирую работу команд.',
	fallbackDescription:
		'Практические материалы и открытые инструменты Opensophy для DevSecOps, безопасной разработки, защиты инфраструктуры и автоматизации CI/CD.',
	/** Author shown in metadata and structured data. */
	author: 'opensophy',
	/** Primary SEO keywords for indexing and discovery. */
	keywords: [
		'Opensophy', 'Даниил Кулешов', 'мастерская DevSecOps', 'внедрение DevSecOps',
		'безопасность CI/CD', 'AppSec', 'Secure SDLC', 'безопасность инфраструктуры',
		'защита цепочки поставок ПО', 'управление уязвимостями', 'инженерная автоматизация',
		'консалтинг DevSecOps', 'Linux', 'Docker', 'SBOM', 'Opensophy NGFW', 'os.mtls'
	],
	/**
	 * Коды подтверждения владения сайтом. Берутся в Google Search Console
	 * и Яндекс.Вебмастере (способ «HTML-тег», значение атрибута content).
	 * Пустая строка — тег не выводится.
	 */
	verification: {
		google: '',
		yandex: '',
		bing: ''
	},
	/** Ключ IndexNow: файл `static/<key>.txt` подтверждает владение доменом. */
	indexNowKey: '67c86cf011fb6bb4e8fa4133b28a5e10',
	/** Default social preview image path. */
	ogImage: '/og-image.jpg',
	/** External profile links used by docs actions and metadata. */
	links: {
		github: 'https://github.com/opensophy-projects',
		/** Repository whose star count is shown in the docs header. */
		repository: 'https://github.com/opensophy-projects/site',
		telegram: 'https://t.me/opensophy',
		email: 'opensophy@gmail.com',
		serviceEmail: 'opensophy@mail.ru'
	},
	/** Package metadata used in installation snippets and docs helpers. */
	package: {
		name: '@opensophy/docs'
	}
};

/** Inferred type for strongly-typed consumers of `siteConfig`. */
export type SiteConfig = typeof siteConfig;
