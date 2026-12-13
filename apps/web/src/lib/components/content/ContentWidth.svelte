<script lang="ts">
	import { widths, type ContentWidth } from './content-width';
	import SolarIcon from '@iconify/svelte/dist/OfflineIcon.svelte';
	import moveHorizontal from '@iconify-icons/solar/move-horizontal-bold-duotone';

	const { value, onSelect, buttonClass }: {
		value: ContentWidth;
		onSelect: (width: ContentWidth) => void;
		buttonClass: string;
	} = $props();

	const id = $props.id();
	const options = Object.keys(widths) as ContentWidth[];
	let expanded = $state(false);
	let container: HTMLDivElement;
	let trigger: HTMLButtonElement;

	function dismissOutside(event: Event) {
		if (expanded && !event.composedPath().includes(container)) expanded = false;
	}

	function close() {
		expanded = false;
		trigger.focus();
	}
</script>

<svelte:window
	onpointerdown={dismissOutside}
	onfocusin={dismissOutside}
	onkeydown={(event) => {
		if (expanded && event.key === 'Escape') close();
	}}
/>

<div class="relative" bind:this={container}>
	<button
		bind:this={trigger}
		type="button"
		class={buttonClass}
		aria-expanded={expanded}
		aria-controls={id}
		aria-label={`Ширина контента — ${widths[value].label}`}
		title="Ширина контента"
		onclick={() => { expanded = !expanded; }}
	>
		<SolarIcon icon={moveHorizontal} width={18} />
	</button>
	<div
		{id}
		hidden={!expanded}
		class="absolute -right-10 top-full mt-2 w-80 rounded-xl border border-border bg-background p-3 text-foreground shadow-xl"
	>
		<p class="mb-2 text-sm font-medium">Ширина контента</p>
		<div class="grid grid-cols-3 gap-1">
			{#each options as option (option)}
				<button
					type="button"
					aria-pressed={option === value}
					class="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-transparent p-1.5 text-xs text-foreground-muted hover:bg-background-inset hover:text-foreground aria-pressed:border-accent aria-pressed:text-accent"
					onclick={() => { onSelect(option); close(); }}
				>
					<span class="w-full rounded border border-border bg-background-inset p-1" aria-hidden="true">
						<span class="block border-x-4 border-border px-1 py-0.5">
							<span class="preview mx-auto block" style:width={widths[option].preview}></span>
						</span>
					</span>
					{widths[option].label}
				</button>
			{/each}
		</div>
	</div>
</div>

<style>
	.preview {
		height: 2rem;
		border-top: 3px solid currentColor;
		background: repeating-linear-gradient(transparent 0 4px, currentColor 4px 6px);
	}
</style>
