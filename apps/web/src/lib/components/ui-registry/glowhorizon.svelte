<script lang="ts">
	export type GlowHorizonVariant = 'top' | 'bottom' | 'left' | 'right';

	type Props = {
		class?: string;
		variant?: GlowHorizonVariant;
		opacity?: number;
		colors?: [string, string, string];
	};

	let {
		class: className = '',
		variant = 'top',
		opacity = 0.28,
		colors = ['#f43f5e', '#fda4af', '#fff1f2']
	}: Props = $props();

	const positions: Record<GlowHorizonVariant, string> = {
		top: '50% 0%',
		bottom: '50% 100%',
		left: '0% 50%',
		right: '100% 50%'
	};
	let gradient = $derived(
		`radial-gradient(125% 125% at ${positions[variant]}, transparent 40%, ${colors[0]} 68%, ${colors[1]} 86%, ${colors[2]} 100%)`
	);
</script>

<div
	class="glow-horizon {className}"
	style="background: {gradient}; --glow-opacity: {opacity};"
	aria-hidden="true"
></div>

<style>
	.glow-horizon {
		position: absolute;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		opacity: var(--glow-opacity, 0.28);
	}

	:global(.dark) .glow-horizon {
		opacity: calc(var(--glow-opacity, 0.28) * 0.79);
	}
</style>
