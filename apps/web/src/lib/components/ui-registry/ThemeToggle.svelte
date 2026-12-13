<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { themeStore } from '$lib/stores/theme.svelte';
	import SolarIcon from '@iconify/svelte/dist/OfflineIcon.svelte';
	import sunIcon from '@iconify-icons/solar/sun-2-bold-duotone';
	import moonIcon from '@iconify-icons/solar/moon-bold-duotone';

	type Props = {
		class?: string;
	};

	const props = $props();
	const className = $derived((props as Props).class ?? '');
</script>

<span class={cn('inset-shadow inline-flex rounded-xl bg-background-inset p-1.5', className)}>
	<button
		type="button"
		class="card relative inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors duration-150 hover:border-accent/60 active:scale-[0.95]"
		onclick={themeStore.toggle}
		aria-label={themeStore.isDark ? 'Светлая тема' : 'Тёмная тема'}
	>
		<span class="sr-only">{themeStore.isDark ? 'Switch to light mode' : 'Switch to dark mode'}</span>
		<span class="theme-toggle-icon theme-toggle-sun">
			<SolarIcon icon={sunIcon} width={16} />
		</span>
		<span class="theme-toggle-icon theme-toggle-moon">
			<SolarIcon icon={moonIcon} width={16} />
		</span>
	</button>
</span>

<style>
	.theme-toggle-icon {
		position: absolute;
		opacity: 0;
		filter: blur(4px);
		scale: 0.25;
		transition:
			opacity 150ms ease-out,
			filter 150ms ease-out,
			scale 150ms ease-out;
		will-change: opacity, filter, scale;
	}

	.theme-toggle-sun {
		opacity: 1;
		filter: blur(0);
		scale: 1;
	}

	:global(.dark) .theme-toggle-sun {
		opacity: 0;
		filter: blur(4px);
		scale: 0.25;
	}

	:global(.dark) .theme-toggle-moon {
		opacity: 1;
		filter: blur(0);
		scale: 1;
	}
</style>
