<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { createHorizon, type HorizonHandle, type HorizonOptions } from './sunrise-horizon';

	type Props = HorizonOptions & {
		class?: string;
		style?: string;
		children?: Snippet;
	};

	let { class: className = '', style = '', children, ...options }: Props = $props();

	let canvas: HTMLCanvasElement;
	let engine: HorizonHandle | undefined;

	onMount(() => {
		try {
			engine = createHorizon(canvas, { ...options });
		} catch {
			canvas.style.background = options.backgroundColor ?? '#07060a';
			return;
		}
		return () => {
			engine?.destroy();
			engine = undefined;
		};
	});

	$effect(() => {
		engine?.update({ ...options });
	});

	export function bloom(x = Math.random(), strength = 1) {
		engine?.bloom(x, strength);
	}

	export function replay() {
		engine?.replay();
	}
</script>

<div class="root {className}" {style}>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	{#if children}
		<div class="content">{@render children()}</div>
	{/if}
</div>

<style>
	.root {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 320px;
		overflow: hidden;
	}
	canvas {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		touch-action: pan-y;
	}
	.content {
		position: relative;
		z-index: 1;
		height: 100%;
		pointer-events: none;
	}
	.content :global(a),
	.content :global(button) {
		pointer-events: auto;
	}
</style>
