<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import SolarIcon from '@iconify/svelte/dist/OfflineIcon.svelte';
	import timeIcon from '@iconify-icons/solar/clock-circle-bold-duotone';
	import layersIcon from '@iconify-icons/solar/layers-bold-duotone';
	import informationIcon from '@iconify-icons/solar/info-circle-bold-duotone';
	import ideaIcon from '@iconify-icons/solar/lightbulb-bold-duotone';
	import securityIcon from '@iconify-icons/solar/shield-bold-duotone';
	import refreshIcon from '@iconify-icons/solar/refresh-circle-bold-duotone';
	import flowIcon from '@iconify-icons/solar/git-branch-bold-duotone';
	import chartEvaluationIcon from '@iconify-icons/solar/chart-2-bold-duotone';
	import constructionIcon from '@iconify-icons/solar/sledgehammer-bold-duotone';
	import radarIcon from '@iconify-icons/solar/radar-bold-duotone';
	import chatIcon from '@iconify-icons/solar/chat-round-bold-duotone';
	import searchLocateIcon from '@iconify-icons/solar/map-point-search-bold-duotone';
	import documentIcon from '@iconify-icons/solar/document-bold-duotone';
	import terminalIcon from '@iconify-icons/solar/code-square-bold-duotone';

	type IconKey =
		| 'contracts'
		| 'scheduling'
		| 'processing'
		| 'diagnostics'
		| 'security'
		| 'cicd'
		| 'pipeline'
		| 'triage'
		| 'construction'
		| 'radar'
		| 'chat'
		| 'search'
		| 'document'
		| 'terminal';

	type FeatureCard = {
		title: string;
		description: string;
		icon: IconKey;
	};
	type Props = {
		class?: string;
		cards?: FeatureCard[];
		separate?: boolean;
	};
	const defaultCards: FeatureCard[] = [
		{
			title: 'Строгие контракты',
			description:
				'Описывайте компоненты с жёсткой валидацией параметров, типов и зависимостей ещё до запуска в продакшен.',
			icon: 'contracts'
		},
		{
			title: 'Планировщик кадров',
			description:
				'Управляйте потоком обработки с явным порядком стадий и поведением инвалидации под конкретный сценарий.',
			icon: 'scheduling'
		},
		{
			title: 'Постобработка',
			description:
				'Компонуйте проходы рендера и именованные таргеты — от одного полноэкранного шейдера до полных визуальных пайплайнов.',
			icon: 'processing'
		},
		{
			title: 'Диагностика ошибок',
			description:
				'Нормализуйте ошибки в структурированные отчёты с фрагментами исходника, подсказками и обработкой для продакшена.',
			icon: 'diagnostics'
		}
	];
	let { class: className = '', cards = defaultCards, separate = false }: Props = $props();
</script>

<div class={cn('w-full', !separate && 'inset-shadow overflow-hidden rounded-xl bg-background-inset p-2', className)}>
	<div class={cn('grid grid-cols-1 sm:grid-cols-2', separate ? 'gap-4' : 'gap-2')}>
		{#each cards as card (card.title)}
			<div
				class="inset-shadow relative isolate overflow-hidden rounded-xl bg-background-inset p-1.5"
				style="background-color: var(--background-inset);"
			>
				<article class={cn('grid h-full content-start gap-3 rounded-lg border p-4 card sm:gap-4 sm:p-6', separate ? 'min-h-44' : 'min-h-54 sm:min-h-72')} style="background-color: var(--background); border-color: var(--border);">
					<div class="flex items-center gap-3">
						<div
							class="inset-shadow grid size-9 shrink-0 place-items-center rounded-sm bg-background-inset text-accent"
						>
							{#if card.icon === 'contracts'}
								<SolarIcon icon={ideaIcon} width={20} />
							{:else if card.icon === 'scheduling'}
								<SolarIcon icon={timeIcon} width={20} />
							{:else if card.icon === 'processing'}
								<SolarIcon icon={layersIcon} width={20} />
							{:else if card.icon === 'security'}
								<SolarIcon icon={securityIcon} width={20} />
							{:else if card.icon === 'cicd'}
								<SolarIcon icon={refreshIcon} width={20} />
							{:else if card.icon === 'pipeline'}
								<SolarIcon icon={flowIcon} width={20} />
							{:else if card.icon === 'triage'}
								<SolarIcon icon={chartEvaluationIcon} width={20} />
							{:else if card.icon === 'construction'}
								<SolarIcon icon={constructionIcon} width={20} />
							{:else if card.icon === 'radar'}
								<SolarIcon icon={radarIcon} width={20} />
							{:else if card.icon === 'chat'}
								<SolarIcon icon={chatIcon} width={20} />
							{:else if card.icon === 'search'}
								<SolarIcon icon={searchLocateIcon} width={20} />
							{:else if card.icon === 'document'}
								<SolarIcon icon={documentIcon} width={20} />
							{:else if card.icon === 'terminal'}
								<SolarIcon icon={terminalIcon} width={20} />
							{:else}
								<SolarIcon icon={informationIcon} width={20} />
							{/if}
						</div>
						<h3 class="text-xl font-medium tracking-tight text-foreground sm:text-2xl">{card.title}</h3>
					</div>
					<p class="text-base font-normal tracking-normal text-foreground-muted sm:text-lg">
						{card.description}
					</p>
				</article>
			</div>
		{/each}
	</div>
</div>