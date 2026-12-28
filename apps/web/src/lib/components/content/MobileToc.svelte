<script lang="ts">
	import TableOfContents from '$lib/components/docs/TableOfContents.svelte';
	import type { ContentTocHeading } from '$lib/content/sections';

	const {
		headings = [],
		title = 'На этой странице',
		selector,
		scrollContainerId
	}: {
		headings?: ContentTocHeading[];
		title?: string;
		selector?: string;
		scrollContainerId?: string;
	} = $props();
</script>

<TableOfContents
	variant="mobile"
	{headings}
	{title}
	{selector}
	{scrollContainerId}
	maxHeight="12.25rem"
/>
