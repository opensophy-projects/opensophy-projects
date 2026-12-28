<script lang="ts">
	import { onMount } from 'svelte';
	import type Cursor from '$lib/components/ui-registry/GhostCursor.svelte';

	let { color, zIndex, class: className }: { color: string; zIndex?: number; class?: string } = $props();
	let GhostCursor = $state<typeof Cursor>();

	onMount(() => {
		// Avoid loading Three.js for a cursor that will never be used.
		const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
		if (
			connection?.saveData ||
			connection?.effectiveType?.endsWith('2g') ||
			!matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)').matches
		) return;

		function loadCursor() {
			void import('$lib/components/ui-registry/GhostCursor.svelte')
				.then((module) => (GhostCursor = module.default))
				.catch(() => undefined);
		}

		window.addEventListener('pointermove', loadCursor, { once: true });
		return () => window.removeEventListener('pointermove', loadCursor);
	});
</script>

{#if GhostCursor}
	<GhostCursor {color} {zIndex} class={className} />
{/if}
