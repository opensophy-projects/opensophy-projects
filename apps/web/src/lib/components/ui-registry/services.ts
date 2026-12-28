import type { Shape } from './AsciiShape.svelte';

export type Service = {
	id: string;
	title: string;
	description: string;
	visual: Shape;
	price: string;
	wide?: boolean;
	recommended?: boolean;
};

export const services: Service[] = [
	{
		id: 'devsecops',
		title: 'Внедрение DevSecOps',
		description: 'Встраиваю проверки кода, зависимостей и секретов в CI/CD. Вместе с командой определяю, какие ошибки должны остановить сборку, а какие можно исправить позже. Настраиваю отчёты и документирую правила выпуска.',
		visual: 'pipeline',
		price: '3 000 ₽/час',
		wide: true,
		recommended: true
	},
	{
		id: 'infrastructure',
		title: 'Безопасность инфраструктуры',
		description: 'Настраиваю Linux, Docker и обратные прокси. Разграничиваю доступ, автоматизирую обновление сертификатов и передаю команде инструкции по эксплуатации.',
		visual: 'shield',
		price: 'По запросу'
	},
	{
		id: 'supply-chain',
		title: 'Безопасность цепочки поставок ПО',
		description: 'Настраиваю сбор перечня компонентов (SBOM), проверку контейнерных образов и подпись артефактов. Команда может проверить состав и происхождение каждой сборки.',
		visual: 'cube',
		price: 'По запросу'
	},
	{
		id: 'vulnerabilities',
		title: 'Управление уязвимостями',
		description: 'Разбираю отчёты сканеров, объединяю дубли и отсеиваю ложные срабатывания. Помогаю разработчикам расставить приоритеты и отслеживать исправления.',
		visual: 'bug',
		price: 'По запросу'
	},
	{
		id: 'automation',
		title: 'Инженерная автоматизация',
		description: 'Связываю сервисы через API, создаю скрипты, ботов и консольные инструменты для повторяющихся задач. Передаю исходный код и инструкции по запуску.',
		visual: 'infinity',
		price: 'от 32 000 ₽'
	},
	{
		id: 'consulting',
		title: 'Консалтинг и сопровождение',
		description: 'Разбираю архитектуру и процессы разработки вместе с командой. Составляю план внедрения DevSecOps, помогаю выбрать инструменты и сопровождаю изменения до запуска.',
		visual: 'cluster',
		price: 'По запросу',
		wide: true
	}
];
