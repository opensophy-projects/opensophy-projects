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
		'Opensophy — мастерская DevSecOps. Разрабатываем и внедряем DevSecOps-культуру: объединяем разработку, эксплуатацию и информационную безопасность, автоматизируем процессы поставки ПО, встраиваем практики AppSec и помогаем командам создавать безопасные и надёжные цифровые продукты.',
	/** Fallback SEO description used on content pages without a frontmatter description. */
	fallbackDescription:
		'Opensophy — мастерская DevSecOps. Разработка и внедрение DevSecOps-культуры, автоматизация CI/CD, безопасность приложений и инфраструктуры, AppSec, аудит и open-source инструменты для надёжной разработки и эксплуатации ПО.',
	/** Author shown in metadata and structured data. */
	author: 'opensophy',
	/** Primary SEO keywords for indexing and discovery. */
	keywords: [
		'opensophy',
		'О Opensophy',
		'мастерская DevSecOps',
		'внедрение DevSecOps-культуры',
		'разработка DevSecOps-процессов',
		'DevSecOps культура',
		'безопасная разработка ПО',
		'AppSec',
		'автоматизация CI/CD',
		'проекты в области DevSecOps',
		'кейсы кибербезопасности',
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
