<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils/cn';
	let { children, class: className = '' }: { children?: Snippet; class?: string } = $props();
</script>

<div class={cn('my-8 grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,max(14rem,30%)),1fr))]', className)}>{@render children?.()}</div>
