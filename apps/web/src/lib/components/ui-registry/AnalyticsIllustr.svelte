<!--
  AnalyticsIllustr.svelte: панель аналитики под лупой — иллюстрация
  платформы NginxionS (аналитика трафика, запросы, производительность).

  Рисунок выполнен тонкой линией (hairline) и следует теме сайта:
  цвета берутся из токенов проекта, поэтому иллюстрация одинаково
  читается в светлой и тёмной теме.

  Props
    accent    цвет акцента (столбцы, кривая, лупа)        по умолчанию var(--accent)
    intensity амплитуда реакции на курсор, 0 — без реакции  по умолчанию 1
    width     CSS-ширина SVG                                по умолчанию min(92vw, 520px)
    label     доступное имя SVG
    class     дополнительный класс для <svg>

  Темизация (CSS custom properties, все необязательны)
    --anl-ink       цвет линий основной фигуры   по умолчанию var(--foreground)
    --anl-paper     заливка карточки и лупы       по умолчанию var(--background)
    --anl-edge      заливка полей и подложек       по умолчанию var(--background-inset)
    --anl-muted     приглушённые линии             по умолчанию var(--foreground-muted)
    --anl-accent    акцентные элементы             по умолчанию var(--accent)

  Мышь: лупа смещается за курсором, столбцы вытягиваются рядом с ней.
  Касание и prefers-reduced-motion отключают реакцию.
-->
<script module lang="ts">
	export type AnalyticsIllustrProps = {
		/** Цвет акцента: столбцы, кривая, лупа. */
		accent?: string;
		/** Амплитуда реакции на курсор (0 — без реакции). */
		intensity?: number;
		/** CSS-ширина иллюстрации. */
		width?: string;
		/** Доступное имя SVG. */
		label?: string;
		class?: string;
	};
</script>

<script lang="ts">
	let {
		accent = 'var(--accent)',
		intensity = 1,
		width = 'min(92vw, 520px)',
		label = 'Панель аналитики NginxionS под лупой',
		class: className = ''
	}: AnalyticsIllustrProps = $props();

	/** Высота столбцов в единицах viewBox. */
	const bars = [18, 33, 24, 47];

	let pointerX = $state(0.5);
	let pointerY = $state(0.5);
	let active = $state(false);

	/** Лупа следует за курсором с небольшим смещением. */
	const lensX = $derived((pointerX - 0.5) * 24 * intensity);
	const lensY = $derived((pointerY - 0.5) * 18 * intensity);

	/** Столбец вытягивается, если курсор рядом с его центром. */
	function barScale(index: number) {
		if (!active) return 1;
		const proximity = Math.max(0, 1 - Math.abs(pointerX - (index + 1) / 5) * 5);
		return 1 + proximity * 0.24 * intensity;
	}

	function handleMove(event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
		if (!rect.width || !rect.height) return;

		pointerX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
		pointerY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
		active = true;
	}

	function handleLeave() {
		active = false;
		pointerX = 0.5;
		pointerY = 0.5;
	}
</script>

<svg
	class="anl {className}"
	style:width
	style:--anl-accent={accent}
	viewBox="0 0 360 310"
	fill="none"
	stroke="currentColor"
	stroke-width="1.15"
	stroke-linecap="round"
	stroke-linejoin="round"
	role="img"
	aria-label={label}
	onpointermove={handleMove}
	onpointerleave={handleLeave}
	onpointercancel={handleLeave}
>
	<!-- Панель аналитики -->
	<g transform="matrix(1 -.42 0 1 43 114)">
		<rect x="-7" y="-6" width="237" height="180" rx="8" fill="var(--anl-edge)" />
		<rect width="237" height="180" rx="8" fill="var(--anl-paper)" />
		<path d="M0 24 H237 M49 24 V180" class="anl-line" />

		{#each [12, 22, 32] as cx (cx)}
			<circle {cx} cy="12" r="2.6" class="anl-dot" />
		{/each}

		<rect
			x="6"
			y="34"
			width="37"
			height="18"
			rx="3"
			fill="var(--anl-accent)"
			fill-opacity=".08"
			stroke="none"
		/>
		<path d="M12 43 H35" stroke="var(--anl-accent)" stroke-width="2.2" />

		<g stroke="var(--anl-muted)" stroke-width="1.7" class="anl-line">
			<path d="M12 64 H34 M12 82 H29 M12 100 H37 M12 118 H32 M12 136 H27 M12 160 H34" />
			<path d="M62 36 H103 M62 42 H89" opacity=".65" />
		</g>

		<path d="M62 101 H224 M138 49 V97" stroke="var(--anl-muted)" opacity=".55" class="anl-line" />

		<!-- Столбцы нагрузки -->
		<g fill="var(--anl-accent)" fill-opacity=".10" stroke="var(--anl-accent)" class="anl-line">
			{#each bars as height, i (i)}
				<rect
					class="anl-bar"
					x={65 + i * 18}
					y={96 - height}
					width="10"
					{height}
					rx="3"
					style:transform="scaleY({barScale(i)})"
				/>
			{/each}
		</g>

		<!-- Линия тренда -->
		<path
			d="M147 88 L160 70 L170 78 L184 56 L195 66 L208 45 L220 51"
			stroke-width="1.4"
			class="anl-line"
		/>

		<!-- Строки лога -->
		<path
			d="M76 117 H202 M76 131 H184 M76 145 H195 M76 159 H158"
			stroke="var(--anl-muted)"
			stroke-width="2.4"
			opacity=".7"
			class="anl-line"
		/>

		<!-- Маркеры событий -->
		<g fill="var(--anl-accent)" fill-opacity=".15" stroke="var(--anl-accent)" class="anl-line">
			{#each [117, 131, 145] as cy (cy)}
				<circle cx="64" {cy} r="2.7" />
			{/each}
		</g>
		<circle cx="64" cy="159" r="2.7" stroke="var(--anl-muted)" class="anl-line" />
	</g>

	<!-- Лупа -->
	<g class="anl-lens" style:transform="translate({lensX}px, {lensY}px)">
		<path d="M276 235 L312 271 Q318 277 324 271 Q330 265 324 259 L288 223 Z" fill="var(--anl-paper)" />
		<circle cx="252" cy="207" r="40" fill="var(--anl-paper)" />
		<path
			d="M249 185 Q252 180 255 185 L273 221 Q276 225 270 225 H234 Q229 225 232 221Z"
			fill="var(--anl-accent)"
			fill-opacity=".07"
			stroke="var(--anl-accent)"
			stroke-width="1.6"
		/>
		<path d="M252 194 V208" stroke="var(--anl-accent)" stroke-width="2.5" />
		<circle cx="252" cy="215" r="1.5" fill="var(--anl-accent)" stroke="none" />
	</g>
</svg>

<style>
	.anl {
		display: block;
		width: 100%;
		height: auto;
		color: var(--anl-ink, var(--foreground));
		--anl-ink: var(--foreground);
		--anl-paper: var(--background);
		--anl-edge: var(--background-inset);
		--anl-muted: var(--foreground-muted);
		--anl-accent: var(--accent);
		touch-action: pan-y;
	}

	/* Тёмная тема: рисуем светлыми линиями по тёмному полю */
	:global(.dark) .anl {
		--anl-ink: oklch(0.9674 0.0013 var(--base-hue));
		--anl-paper: var(--background);
		--anl-edge: var(--background-inset);
		--anl-muted: oklch(0.669 0.0107 var(--base-hue));
	}

	.anl-line {
		stroke: var(--anl-ink);
	}

	.anl-dot {
		fill: var(--anl-muted);
		stroke: none;
	}

	.anl-bar {
		transform-box: fill-box;
		transform-origin: bottom;
		transition: transform 250ms ease-out;
	}

	.anl-lens {
		transition: transform 250ms ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		.anl-lens,
		.anl-bar {
			transition: none;
		}
	}
</style>
