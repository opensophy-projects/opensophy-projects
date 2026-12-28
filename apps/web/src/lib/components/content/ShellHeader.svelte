<script lang="ts">
	import SolarIcon from '@iconify/svelte/dist/OfflineIcon.svelte';
	import rightPanelIcon from '@iconify-icons/solar/sidebar-minimalistic-bold-duotone';
	import WidthPicker from './ContentWidth.svelte';
	import type { ContentWidth } from './content-width';
	import ShellThemeToggle from '$lib/components/content/ShellThemeToggle.svelte';

	const {
		width,
		onWidthChange,
		showThemeToggle = true,
		showAsideToggle = false,
		asideVisible = true,
		onToggleAside
	}: {
		width?: ContentWidth;
		onWidthChange: (value: ContentWidth) => void;
		showThemeToggle?: boolean;
		showAsideToggle?: boolean;
		asideVisible?: boolean;
		onToggleAside?: () => void;
	} = $props();

	// Same raised inset look as the sidebar's search and section picker.
	const buttonClass =
		'inset-shadow relative inline-flex size-8 cursor-pointer items-center justify-center rounded-sm bg-background-inset text-foreground-muted transition-[color,scale] duration-150 ease-out hover:text-foreground active:scale-[0.95]';

	// Notch geometry: the slanted edge and the rounded step where it meets the card border.
	const NOTCH_HEIGHT = 40;
	const SLANT_WIDTH = 24;
	const CORNER = 12;
	const edgeY = NOTCH_HEIGHT - 0.5;
</script>

{#if width || showThemeToggle || showAsideToggle}
	<!-- Cut-out in the card's top-left corner, painted with the page background. -->
	<div
		class="notch absolute -top-px -left-px z-20 hidden lg:flex"
		style={`height: ${NOTCH_HEIGHT}px`}
	>
		<!-- One silhouette keeps the shadow continuous across the slope and the rounded corner. -->
		<div class="notch-edge pointer-events-none absolute inset-0 flex" aria-hidden="true">
			<svg
				class="block shrink-0 overflow-visible"
				width={SLANT_WIDTH}
				height={NOTCH_HEIGHT}
				viewBox={`0 0 ${SLANT_WIDTH} ${NOTCH_HEIGHT}`}
				aria-hidden="true"
			>
				<path
					class="notch-fill"
					d={`M0 -2 H${SLANT_WIDTH + 2} V${edgeY} H${SLANT_WIDTH} C${SLANT_WIDTH / 2} ${edgeY} ${SLANT_WIDTH / 2} 0.5 0 0.5 Z`}
				/>
				<path
					class="notch-stroke"
					d={`M0 0.5 C${SLANT_WIDTH / 2} 0.5 ${SLANT_WIDTH / 2} ${edgeY} ${SLANT_WIDTH} ${edgeY}`}
				/>
			</svg>
			<div class="notch-bar relative flex-1 bg-background">
				<span class="absolute bottom-0 left-0 h-px bg-border" style={`right: ${CORNER}px`}></span>
			</div>
			<svg
				class="absolute right-0 block"
				style={`top: ${NOTCH_HEIGHT - 1}px`}
				width={CORNER}
				height={CORNER}
				viewBox={`0 0 ${CORNER} ${CORNER}`}
				aria-hidden="true"
			>
				<path
					class="notch-fill"
					d={`M0 0 H${CORNER} V${CORNER} H${CORNER - 0.5} A${CORNER - 0.5} ${CORNER - 0.5} 0 0 0 0 0.5 Z`}
				/>
				<path
					class="notch-stroke"
					d={`M0 0.5 A${CORNER - 0.5} ${CORNER - 0.5} 0 0 1 ${CORNER - 0.5} ${CORNER}`}
				/>
			</svg>
		</div>
		<div class="relative flex items-center gap-1.5 pr-1 pl-2" style={`margin-right: ${SLANT_WIDTH}px`}>
			{#if showThemeToggle}
				<ShellThemeToggle class={buttonClass} />
			{/if}

			{#if width}
				<WidthPicker value={width} onSelect={onWidthChange} {buttonClass} />
			{/if}

			{#if showAsideToggle}
				<button
					type="button"
					onclick={onToggleAside}
					class={buttonClass}
					aria-label={asideVisible ? 'Скрыть правую панель' : 'Показать правую панель'}
					aria-pressed={!asideVisible}
					title={asideVisible ? 'Скрыть правую панель' : 'Показать правую панель'}
				>
					<SolarIcon icon={rightPanelIcon} width={16} />
				</button>
			{/if}
		</div>
	</div>
{/if}

<style>
	.notch-edge {
		/* Mirror only the silhouette; icons, hover states and hit targets stay upright. */
		transform: scaleX(-1);
		clip-path: polygon(0 -2px, calc(100% + 2px) -2px, calc(100% + 2px) 100%, 100% 100%,
			100% calc(100% + 12px), 0 calc(100% + 12px));
		filter: drop-shadow(0 1px 0.5px rgb(0 0 0 / 6%))
			drop-shadow(0 1.5px 1.5px rgb(0 0 0 / 6%))
			drop-shadow(0 3px 3px rgb(0 0 0 / 6%));
	}

	/* Overlap the joins at fractional zoom and keep the outer shadow off the right edge. */
	.notch-bar::after {
		content: '';
		position: absolute;
		/* Cover the card border even when the top pixel rounds at fractional zoom. */
		inset: -2px -12px 0 0;
		z-index: -1;
		background: var(--color-background);
	}

	.notch-fill {
		fill: var(--color-background);
	}

	.notch-stroke {
		fill: none;
		stroke: var(--color-border);
		stroke-width: 1;
	}
</style>
