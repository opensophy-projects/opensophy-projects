<!--
  Svelosophy.svelte: лента-«змейка» с орбитами и узлами — иллюстрация
  библиотеки компонентов Svelosophy (бывш. os.ui).

  Рисунок выполнен тонкой линией (hairline) и следует теме сайта:
  цвета берутся из токенов проекта, поэтому иллюстрация одинаково
  читается в светлой и тёмной теме.

  Props
    accent    цвет акцента (лента, точки-узлы)                 по умолчанию var(--accent)
    intensity амплитуда реакции на курсор, 0 — без реакции       по умолчанию 1
    width     CSS-ширина SVG                                     по умолчанию min(92vw, 520px)
    label     доступное имя SVG
    class     дополнительный класс для <svg>

  Темизация (CSS custom properties, все необязательны)
    --svl-ink       цвет линий основной фигуры   по умолчанию var(--foreground)
    --svl-paper     заливка фигуры               по умолчанию var(--background)
    --svl-soft      приглушённые линии           по умолчанию var(--foreground-muted)
    --svl-accent    акцентные элементы           по умолчанию var(--accent)

  Мышь: фигура и орбиты слегка расходятся вслед за курсором.
  Касание и prefers-reduced-motion отключают реакцию.
-->
<script module lang="ts">
	export type SvelosophyProps = {
		/** Цвет акцента: лента и точки-узлы. */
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
		label = 'Лента Svelosophy с орбитами и узлами',
		class: className = ''
	}: SvelosophyProps = $props();

	let pointerX = $state(0);
	let pointerY = $state(0);

	/** Смещение фигуры: следует за курсором с лёгким затуханием. */
	const ribbonX = $derived(pointerX * intensity);
	const ribbonY = $derived(pointerY * intensity);
	/** Орбиты реагируют слабее и в другую сторону — появляется глубина. */
	const orbitX = $derived(-pointerX * 0.45 * intensity);
	const orbitY = $derived(-pointerY * 0.45 * intensity);

	function handleMove(event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
		if (!rect.width || !rect.height) return;

		pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
		pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
	}

	function handleLeave() {
		pointerX = 0;
		pointerY = 0;
	}
</script>

<svg
	class="svl {className}"
	style:width
	style:--svl-accent={accent}
	viewBox="0 0 360 280"
	xmlns="http://www.w3.org/2000/svg"
	role="img"
	aria-label={label}
	onpointermove={handleMove}
	onpointerleave={handleLeave}
	onpointercancel={handleLeave}
>
	<!-- Орбиты: тонкие линии и узлы вокруг ленты -->
	<g class="svl-orbits" style:transform="translate({orbitX}px, {orbitY}px)">
		<path class="svl-orbit" d="M139 67 C210 -4 327 21 299 135" />
		<path class="svl-orbit svl-orbit-dashed" d="M111 73 C54 68 45 110 79 134 M214 132 C324 119 331 195 249 211" />
		<path class="svl-orbit" d="M55 27 L128 70 M113 38 L144 57 M223 229 L278 262 M239 226 L253 235 M106 259 Q174 248 218 212" />
		<circle cx="264" cy="39" r="3.5" class="svl-node" />
		<g class="svl-dots">
			<circle cx="55" cy="27" r="4" />
			<circle cx="111" cy="73" r="1.7" />
			<circle cx="79" cy="134" r="1.7" />
			<circle cx="298" cy="151" r="2" />
			<circle cx="278" cy="262" r="3.8" />
		</g>
	</g>

	<!-- Основная лента -->
	<g class="svl-ribbon" style:transform="translate({ribbonX}px, {ribbonY}px)">
		<path
			class="svl-paper"
			d="M139 70 Q153 62 170 59 L242 46 C273 40 277 83 246 90 L176 104 C164 106 156 113 158 122 L213 137 C255 148 267 183 241 204 Q223 225 180 238 L111 253 C77 260 82 210 119 204 L195 190 C211 187 209 174 198 172 L143 158 C97 147 91 103 139 70Z"
		/>
		<path
			class="svl-paper"
			d="M139 70 Q153 62 170 59 L242 46 C273 40 277 83 246 90 L176 104 C164 106 156 113 158 122 L145 119 C119 111 120 86 139 70Z"
		/>
		<path class="svl-detail" d="M151 120 C134 104 146 88 164 84 L235 70 Q252 67 253 83" />
		<path
			class="svl-accent-fill"
			d="M139 70 C121 85 120 111 145 119 L223 140 C260 150 270 186 241 204 Q229 214 218 219 C245 190 229 166 205 160 L135 142 C102 133 98 99 139 70Z"
		/>
		<path class="svl-detail" d="M111 253 C91 235 109 220 126 217 L195 204 Q223 198 206 174" />
	</g>
</svg>

<style>
	.svl {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		fill: none;
		stroke: var(--svl-ink, var(--foreground));
		stroke-width: 0.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		--svl-ink: var(--foreground);
		--svl-paper: var(--background);
		--svl-soft: var(--foreground-muted);
		--svl-accent: var(--accent);
		touch-action: pan-y;
	}

	/* Тёмная тема: рисуем светлыми линиями по тёмному полю */
	:global(.dark) .svl {
		--svl-ink: oklch(0.9674 0.0013 var(--base-hue));
		--svl-paper: var(--background);
		--svl-soft: oklch(0.669 0.0107 var(--base-hue));
	}

	.svl-paper {
		fill: var(--svl-paper);
	}

	.svl-node {
		fill: var(--svl-paper);
	}

	.svl-dots {
		fill: var(--svl-accent);
		stroke: none;
	}

	.svl-accent-fill {
		fill: color-mix(in srgb, var(--svl-accent) 14%, var(--svl-paper));
		stroke: none;
	}

	.svl-orbit {
		stroke: var(--svl-soft);
		opacity: 0.55;
	}

	.svl-orbit-dashed {
		stroke-dasharray: 3 4;
	}

	.svl-detail {
		opacity: 0.65;
	}

	.svl-ribbon,
	.svl-orbits {
		transition: transform 240ms ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		.svl-ribbon,
		.svl-orbits {
			transition: none;
		}
	}
</style>
