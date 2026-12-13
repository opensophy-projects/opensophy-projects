<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils/cn';
	import SolarIcon from '@iconify/svelte/dist/OfflineIcon.svelte';
	import informationIcon from '@iconify-icons/solar/info-circle-bold-duotone';
	import ideaIcon from '@iconify-icons/solar/lightbulb-bold-duotone';
	import warningAltIcon from '@iconify-icons/solar/danger-triangle-bold-duotone';
	import errorIcon from '@iconify-icons/solar/danger-circle-bold-duotone';
	import checkmarkFilledIcon from '@iconify-icons/solar/check-circle-bold-duotone';

	type Variant = 'note' | 'tip' | 'important' | 'warning' | 'caution';
	const config = {
		note: { label: 'Примечание', icon: informationIcon },
		tip: { label: 'Совет', icon: ideaIcon },
		important: { label: 'Важно', icon: checkmarkFilledIcon },
		warning: { label: 'Предупреждение', icon: warningAltIcon },
		caution: { label: 'Осторожно', icon: errorIcon }
	} satisfies Record<Variant, { label: string; icon: typeof informationIcon }>;
	let {
		children,
		title,
		variant = 'note',
		class: className = ''
	}: { children?: Snippet; title?: string; variant?: Variant; class?: string } = $props();
	const item = $derived(config[variant]);
</script>

<div class={cn('inset-shadow my-6 rounded-lg bg-background-inset p-1.5', className)}>
	<div class="grid overflow-hidden rounded-md bg-background card sm:grid-cols-[3.25rem_1fr]">
		<div class="flex items-center justify-center bg-accent text-background sm:min-h-full">
			{#key item.icon}
				{@const Icon = item.icon}
				<SolarIcon icon={Icon} width={22} />
			{/key}
		</div>
		<div class="px-5 py-4">
			<div class="text-sm font-semibold tracking-wide text-foreground uppercase">
				{title ?? item.label}
			</div>
			<div class="mt-2 text-base leading-relaxed text-foreground-muted [&>p:first-child]:mt-0">
				{@render children?.()}
			</div>
		</div>
	</div>
</div>
