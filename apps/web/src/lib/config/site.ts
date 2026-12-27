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
		'Opensophy — независимый IT-проект и мастерская DevSecOps. Здесь представлены проекты и практические кейсы в области кибербезопасности, аудита веб-приложений, автоматизации инфраструктуры, разработки цифровых продуктов и open-source инструментов.',
	/** Fallback SEO description used on content pages without a frontmatter description. */
	fallbackDescription:
		'Opensophy — независимая IT-мастерская: проекты, портфолио и практические кейсы по DevSecOps, кибербезопасности, аудиту приложений, автоматизации процессов, веб-разработке и open-source инструментам.',
	/** Author shown in metadata and structured data. */
	author: 'opensophy',
	/** Primary SEO keywords for indexing and discovery. */
	keywords: [
		'opensophy',
		'О Opensophy',
		'Opensophy проекты',
		'Opensophy портфолио',
		'проекты в области DevSecOps',
		'кейсы кибербезопасности',
		'практические IT-проекты',
		'разработка и автоматизация инфраструктуры',
		'opensophy - открытая философия',
		'открытая философия',
		'открытая философия в IT',
		'opensophy DevSecOps',
		'opensophy кибербезопасность',
		'DevSecOps',
		'DevSecOps инженер',
		'автоматизация бизнес-процессов',
		'разработка цифровых продуктов',
		'проектирование интерфейсов',
		'разработка Svelte',
		'управление инфраструктурой',
		'кибербезопасность',
		'информационная безопасность',
		'безопасность',
		'безопасность приложений',
		'безопасность инфраструктуры',
		'web app audit',
		'аудит приложений',
		'аудит инфраструктуры',
		'SAST',
		'DAST',
		'SCA',
		'CI/CD',
		'CI/CD security',
		'CI/CD безопасность',
		'Zero Trust',
		'mTLS',
		'mTLS сертификаты',
		'Docker security',
		'безопасность Docker',
		'Bash',
		'Python',
		'AI security',
		'инфраструктура',
		'автоматизация',
		'автоматизация рутинных задач',
		'open source',
		'open-source',
		'открытый исходный код',
		'документация',
		'os.docs',
		'Svelosophy',
		'os.mtls',
		'NginxionS',
		'WAF',
		'web application firewall',
		'VPN',
		'P2P',
		'responsible disclosure',
		'ответственное раскрытие уязвимостей',
		'pentest',
		'пентест',
		'проверка защищённости',
			'услуги информационной безопасности',
			'услуги кибербезопасности',
			'аудит безопасности',
			'аудит информационной безопасности',
			'оценка защищённости',
			'тестирование на проникновение',
			'тест на проникновение',
			'пентест сайта',
			'пентест веб-приложения',
			'пентест инфраструктуры',
			'поиск уязвимостей',
			'анализ уязвимостей',
			'управление уязвимостями',
			'поиск утечек данных',
			'поиск утечек секретов',
			'защита данных',
			'защита веб-приложений',
			'безопасность сайта',
			'безопасность API',
			'безопасность DevOps',
			'безопасность CI/CD',
			'DevSecOps услуги',
			'DevOps услуги',
			'IT услуги',
			'услуги для бизнеса',
			'IT-аутсорсинг',
			'технический аудит',
			'автоматизация IT',
			'автоматизация процессов',
			'автоматизация инфраструктуры',
			'настройка CI/CD',
			'сопровождение инфраструктуры',
			'облачная инфраструктура',
			'контейнеризация',
			'мониторинг инфраструктуры',
			'opensophy услуги',
			'opensophy security',
			'opensophy services',
			'opensophy безопасность',
			'opensophy аудит',
			'opensophy DevOps',
			'opensophy pentest',
			'opensophy security audit'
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
		email: 'opensophy@gmail.com'
	},
	/** Package metadata used in installation snippets and docs helpers. */
	package: {
		name: '@opensophy/docs'
	}
};

/** Inferred type for strongly-typed consumers of `siteConfig`. */
export type SiteConfig = typeof siteConfig;
