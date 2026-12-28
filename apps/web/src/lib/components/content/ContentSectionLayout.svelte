<script lang="ts">
	import { page } from '$app/state';
	import { beforeNavigate, afterNavigate } from '$app/navigation';
	import { onMount, tick, type Snippet } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import ContentSidebar from '$lib/components/content/ContentSidebar.svelte';
	import MobileSidebar from '$lib/components/content/MobileSidebar.svelte';
	import MobileToc from '$lib/components/content/MobileToc.svelte';
	import { widths, type ContentWidth } from './content-width';
	import ShellHeader from '$lib/components/content/ShellHeader.svelte';
	import ScrollArea from '$lib/components/ui-registry/ScrollArea.svelte';
	import { type SectionUiConfig } from '$lib/config/content-ui';
	import type { ContentItem, ContentSectionLink } from '$lib/config/navigation';
	import type { ContentTocHeading } from '$lib/content/sections';
	import { cn } from '$lib/utils/cn';

	type SidebarConfig = {
		navigation: ContentItem[];
		navigationLabel: string;
		basePath: string;
		showSearch?: boolean;
		showThemeToggle?: boolean;
		showRepositoryLink?: boolean;
		repositoryUrl?: string;
		repositoryAriaLabel?: string;
		searchConfig?: SectionUiConfig['search'];
		sectionLinks?: ContentSectionLink[];
	};

	const DEFAULT_GRID_CLASS_BASE =
		'relative flex size-full min-h-0 min-w-0 lg:grid lg:grid-cols-[21rem_minmax(0,1fr)]';
	const DEFAULT_GRID_CLASS_WITH_ASIDE = 'lg:grid-cols-[21rem_minmax(0,1fr)_21rem]';
	const DEFAULT_SIDEBAR_SHELL_CLASS = 'hidden min-h-0 lg:block lg:h-full lg:p-4 lg:pr-0';
	const DEFAULT_ASIDE_SHELL_CLASS = 'hidden min-h-0 lg:block lg:h-full lg:p-4 lg:pl-0';
	const DEFAULT_CONTENT_SHELL_CLASS =
		'flex h-full min-h-0 w-full min-w-0 flex-1 lg:pt-2 lg:pr-2 lg:pb-2 lg:pl-4';
	const DEFAULT_CONTENT_WRAPPER_CLASS_BASE =
		'inset-shadow relative flex h-full max-h-full min-h-0 w-full min-w-0 flex-col overflow-hidden border-0 border-border bg-background-inset pt-12 lg:overflow-visible lg:rounded-xl lg:border lg:pt-0';
	const DEFAULT_CONTENT_WRAPPER_CLASS_WITH_ASIDE = '';
	const DEFAULT_SCROLL_AREA_CLASS_BASE = 'min-h-0 w-full min-w-0 flex-1';
	const DEFAULT_SCROLL_AREA_CLASS_NO_ASIDE = '';
	const DEFAULT_SCROLL_AREA_CLASS_WITH_ASIDE = '';
	const DEFAULT_SCROLL_VIEWPORT_CLASS_BASE = 'rounded-lg overscroll-none flex flex-col';
	const DEFAULT_SCROLL_VIEWPORT_CLASS_PADDED = 'gap-8 px-4 py-8 lg:px-8 lg:pt-14';
	const DEFAULT_SCROLL_VIEWPORT_CLASS_PADDED_WITH_ASIDE =
		'max-w-none';
	const DEFAULT_SCROLL_VIEWPORT_CLASS_COMPACT = 'h-full gap-6';
	const DEFAULT_SCROLL_VIEWPORT_STYLE =
		'mask-image: linear-gradient(to bottom, transparent, black 16px, black calc(100% - 16px), transparent); -webkit-mask-image: linear-gradient(to bottom, transparent, black 16px, black calc(100% - 16px), transparent);';

	const {
		mainId,
		scrollContainerId,
		gridClass,
		contentWrapperClass,
		scrollAreaClass,
		scrollViewportClass,
		scrollViewportStyle,
		// feature flags
		showAside = true,
		innerViewportStyle = true,
		sidebarConfig,
		headings = [] as ContentTocHeading[],
		tocTitle,
		tocSelector,
		main,
		aside
	}: {
		mainId: string;
		scrollContainerId: string;
		gridClass?: string;
		contentWrapperClass?: string;
		scrollAreaClass?: string;
		scrollViewportClass?: string;
		scrollViewportStyle?: string;
		showAside?: boolean;
		innerViewportStyle?: boolean;
		sidebarConfig: SidebarConfig;
		headings?: ContentTocHeading[];
		tocTitle?: string;
		tocSelector?: string;
		main: Snippet;
		aside?: Snippet;
	} = $props();

	const WIDTH_KEY = 'content-width';
	let width = $state<ContentWidth>('full');

	function setWidth(next: ContentWidth) {
		width = next;
		try {
			localStorage.setItem(WIDTH_KEY, next);
		} catch {
			// Keep the selection for this session when storage is disabled.
		}
	}

	const ASIDE_HIDDEN_STORAGE_KEY = 'content-aside-hidden';
	let asideHidden = $state(false);
	const hasAside = $derived(showAside && Boolean(aside));
	const resolvedShowAside = $derived(hasAside && !asideHidden);

	function toggleAside() {
		asideHidden = !asideHidden;
		try {
			localStorage.setItem(ASIDE_HIDDEN_STORAGE_KEY, asideHidden ? '1' : '0');
		} catch {
			// Storage unavailable — the choice just isn't remembered.
		}
	}
	const resolvedGridClass = $derived(
		gridClass ?? cn(DEFAULT_GRID_CLASS_BASE, resolvedShowAside && DEFAULT_GRID_CLASS_WITH_ASIDE)
	);
	const resolvedContentWrapperClass = $derived(
		contentWrapperClass ??
			cn(
				DEFAULT_CONTENT_WRAPPER_CLASS_BASE,
				resolvedShowAside && DEFAULT_CONTENT_WRAPPER_CLASS_WITH_ASIDE
			)
	);
	const resolvedScrollAreaClass = $derived(
		scrollAreaClass ??
			cn(
				DEFAULT_SCROLL_AREA_CLASS_BASE,
				resolvedShowAside
					? DEFAULT_SCROLL_AREA_CLASS_WITH_ASIDE
					: DEFAULT_SCROLL_AREA_CLASS_NO_ASIDE
			)
	);
	const resolvedScrollViewportClass = $derived(
		scrollViewportClass ??
			cn(
				DEFAULT_SCROLL_VIEWPORT_CLASS_BASE,
				innerViewportStyle
					? cn(
							DEFAULT_SCROLL_VIEWPORT_CLASS_PADDED,
							resolvedShowAside && DEFAULT_SCROLL_VIEWPORT_CLASS_PADDED_WITH_ASIDE
						)
					: DEFAULT_SCROLL_VIEWPORT_CLASS_COMPACT
			)
	);
	const resolvedScrollViewportStyle = $derived(
		scrollViewportStyle ?? (innerViewportStyle ? DEFAULT_SCROLL_VIEWPORT_STYLE : undefined)
	);

	const navigation = $derived(sidebarConfig.navigation);
	const navigationLabel = $derived(sidebarConfig.navigationLabel);
	const basePath = $derived(sidebarConfig.basePath);
	const showSearch = $derived(sidebarConfig.showSearch);
	const showThemeToggle = $derived(sidebarConfig.showThemeToggle);
	const showRepositoryLink = $derived(sidebarConfig.showRepositoryLink);
	const repositoryUrl = $derived(sidebarConfig.repositoryUrl);
	const repositoryAriaLabel = $derived(sidebarConfig.repositoryAriaLabel);
	const searchConfig = $derived(sidebarConfig.searchConfig);
	const sectionLinks = $derived(sidebarConfig.sectionLinks ?? []);

	const scrollPositions = new SvelteMap<string, number>();
	let hashFallbackTimer: ReturnType<typeof setTimeout> | null = null;

	function clearHashFallbackTimer() {
		if (hashFallbackTimer) {
			clearTimeout(hashFallbackTimer);
			hashFallbackTimer = null;
		}
	}

	async function scrollToHash(hash: string) {
		if (!hash) return;
		const id = hash.substring(1);

		const scrollToElement = () => {
			const element = document.getElementById(id);
			if (element) {
				element.scrollIntoView({
					behavior: 'smooth',
					block: 'start'
				});
				return true;
			}
			return false;
		};

		clearHashFallbackTimer();
		await tick().then(() => {
			if (!scrollToElement()) {
				hashFallbackTimer = setTimeout(scrollToElement, 100);
			}
		});
	}

	beforeNavigate(() => {
		const elem = document.getElementById(scrollContainerId);
		if (elem) {
			scrollPositions.set(page.url.pathname, elem.scrollTop);
		}
	});

	afterNavigate((nav) => {
		const elem = document.getElementById(scrollContainerId);
		if (elem && !page.url.hash) {
			if (nav.type === 'popstate') {
				const saved = scrollPositions.get(page.url.pathname);
				if (saved !== undefined) {
					elem.scrollTop = saved;
				}
			} else {
				elem.scrollTop = 0;
			}
		}

		if (page.url.hash) {
			void scrollToHash(page.url.hash);
		}
	});

	onMount(() => {
		try {
			asideHidden = localStorage.getItem(ASIDE_HIDDEN_STORAGE_KEY) === '1';
			const saved = localStorage.getItem(WIDTH_KEY);
			if (saved === 'article' || saved === 'wide') width = saved;
		} catch {
			// Storage unavailable — keep the panel visible.
		}

		const handleHashChange = () => {
			void scrollToHash(window.location.hash);
		};

		window.addEventListener('hashchange', handleHashChange);
		handleHashChange();

		return () => {
			window.removeEventListener('hashchange', handleHashChange);
			clearHashFallbackTimer();
		};
	});
</script>

<a
	href={`#${mainId}`}
	class="sr-only fixed top-3 left-3 z-100 bg-foreground px-4 py-2 text-sm text-background-inset focus:not-sr-only"
>
	Перейти к содержимому
</a>

<main id={mainId} tabindex="-1" class="relative h-dvh bg-background text-foreground">
	<MobileSidebar
		{navigation}
		{navigationLabel}
		{basePath}
		{showSearch}
		{showThemeToggle}
		{showRepositoryLink}
		{repositoryUrl}
		{repositoryAriaLabel}
		{searchConfig}
		{sectionLinks}
	/>

	<div class={resolvedGridClass}>
		<div class={DEFAULT_SIDEBAR_SHELL_CLASS}>
			<ContentSidebar
				{navigation}
				{navigationLabel}
				{basePath}
				{showSearch}
				showThemeToggle={false}
				{showRepositoryLink}
				{repositoryUrl}
				{repositoryAriaLabel}
				{searchConfig}
				{sectionLinks}
			/>
		</div>

		<div class={DEFAULT_CONTENT_SHELL_CLASS}>
			<div class={resolvedContentWrapperClass} style:--article-width={widths[width].limit}>
				<ShellHeader
					width={innerViewportStyle ? width : undefined}
					onWidthChange={setWidth}
					{showThemeToggle}
					showAsideToggle={hasAside}
					asideVisible={!asideHidden}
					onToggleAside={toggleAside}
				/>
				{#if headings.length > 0}
					<div class="shrink-0 border-b border-border bg-background lg:hidden">
						<MobileToc
							{headings}
							title={tocTitle}
							selector={tocSelector}
							{scrollContainerId}
						/>
					</div>
				{/if}
				<ScrollArea
					mode="vertical"
					id={scrollContainerId}
					class={resolvedScrollAreaClass}
					viewportClass={resolvedScrollViewportClass}
					viewportStyle={resolvedScrollViewportStyle}
					showScrollbar={false}
				>
					{@render main()}
				</ScrollArea>
			</div>
		</div>

		{#if aside && resolvedShowAside}
			<div class={DEFAULT_ASIDE_SHELL_CLASS}>
				{@render aside()}
			</div>
		{/if}
	</div>
</main>
