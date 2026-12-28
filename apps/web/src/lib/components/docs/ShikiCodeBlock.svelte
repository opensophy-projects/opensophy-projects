<script lang="ts">
	import Pre from './markdown/Pre.svelte';

	type Props = {
		code: string;
		htmlLight: string;
		htmlDark?: string;
		lang?: string;
		class?: string;
		unstyled?: boolean;
	};

	let { code, htmlLight, htmlDark, lang, class: className, unstyled = false }: Props = $props();
</script>

<Pre {code} class={className} data-language={lang} {unstyled}>
	<div class:shiki-theme-light={htmlDark !== undefined}>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html htmlLight}
	</div>
	{#if htmlDark !== undefined}
		<div class="shiki-theme-dark">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html htmlDark}
		</div>
	{/if}
</Pre>

<style>
	/* Shiki emits both token colors in the same pre-rendered block. */
	:global(.shiki-themes span[style]) {
		font-style: var(--shiki-light-font-style, inherit);
		font-weight: var(--shiki-light-font-weight, inherit);
		text-decoration: var(--shiki-light-text-decoration, inherit);
	}

	:global(.dark .shiki-themes span[style]) {
		color: var(--shiki-dark) !important;
		font-style: var(--shiki-dark-font-style, inherit) !important;
		font-weight: var(--shiki-dark-font-weight, inherit) !important;
		text-decoration: var(--shiki-dark-text-decoration, inherit) !important;
	}
</style>
