<script module lang="ts">
	export type LogoRevealProps = {
		/** URL логотипа. По умолчанию — логотип проекта. */
		src?: string;
		/** URL маски прогресса: её яркость задаёт порядок проявления. */
		maskSrc?: string;
		/** Цвет логотипа в HEX. */
		color?: string;
		/** Доля меньшей стороны контейнера, которую занимает логотип. */
		fill?: number;
		/** Длительность проявления логотипа в секундах. */
		revealDuration?: number;
		/** Задержка перед началом проявления в секундах. */
		delay?: number;
		/** Сообщить родителю, когда первый кадр отрисован. */
		onReady?: () => void;
		/** Сообщить родителю, когда логотип полностью проявлен. */
		onComplete?: () => void;
		/** Сообщить родителю, если WebGL недоступен или текстуры не загрузились. */
		onError?: (error: Error) => void;
		/** CSS-классы контейнера. */
		class?: string;
		/** Inline-стили контейнера. */
		style?: string;
	};
</script>

<script lang="ts">
	import { onDestroy } from 'svelte';
	import {
		DEFAULT_LOGO_COLOR,
		DEFAULT_LOGO_MASK_SRC,
		DEFAULT_LOGO_SRC,
		bindGeometry,
		clamp,
		createGeometry,
		createProgram,
		createTexture,
		easeInOutCubic,
		fitLogo,
		hexToRgb,
		loadImage
	} from './logo-webgl';

	let {
		src = DEFAULT_LOGO_SRC,
		maskSrc = DEFAULT_LOGO_MASK_SRC,
		color = DEFAULT_LOGO_COLOR,
		fill = 0.95,
		revealDuration = 3.2,
		delay = 0,
		onReady,
		onComplete,
		onError,
		class: className = '',
		style = ''
	}: LogoRevealProps = $props();

	const FRAGMENT_SOURCE = `#version 300 es
	precision highp float;

	in vec2 vUv;
	out vec4 fragColor;

	uniform sampler2D uLogo;
	uniform sampler2D uMask;
	uniform vec3 uColor;
	uniform float uReveal;

	void main() {
		float mask = texture(uMask, vUv).r;
		float alpha = texture(uLogo, vUv).a;

		// Проявление идёт по значению маски: пиксели появляются
		// в порядке её яркости, а не построчно.
		float visible = 1.0 - smoothstep(uReveal - 0.06, uReveal, mask);

		// Светлее полоса, которая гаснет за фронтом проявления.
		float sweep = exp(-abs(mask - uReveal) * 12.0) * step(0.001, uReveal);

		float total = alpha * visible;
		vec3 tint = mix(uColor, vec3(1.0), sweep * 0.35);

		fragColor = vec4(tint * total, total);
	}`;

	let container = $state<HTMLDivElement | undefined>(undefined);
	let canvas = $state<HTMLCanvasElement | undefined>(undefined);

	let destroy: (() => void) | null = null;

	$effect(() => {
		const host = container;
		const target = canvas;
		if (!host || !target) return;

		let disposed = false;
		let raf = 0;
		let resizeObserver: ResizeObserver | null = null;
		let release: (() => void) | null = null;

		const fail = (error: Error) => {
			onError?.(error);
		};

		const start = async () => {
			const context = target.getContext('webgl2', {
				alpha: true,
				antialias: true,
				premultipliedAlpha: false,
				powerPreference: 'low-power'
			});

			if (!context) {
				fail(new Error('WebGL2 недоступен: логотип не будет отрисован'));
				return;
			}

			let logoImage: HTMLImageElement;
			let maskImage: HTMLImageElement;
			try {
				[logoImage, maskImage] = await Promise.all([loadImage(src), loadImage(maskSrc)]);
			} catch (error) {
				fail(error instanceof Error ? error : new Error('Не удалось загрузить текстуры'));
				return;
			}

			if (disposed) return;

			const program = createProgram(context, FRAGMENT_SOURCE);
			if (!program) {
				fail(new Error('Не удалось собрать шейдер логотипа'));
				return;
			}

			const geometry = createGeometry(context, program);
			if (!geometry) {
				context.deleteProgram(program);
				fail(new Error('Не удалось создать геометрию логотипа'));
				return;
			}

			const logoTexture = createTexture(context, logoImage);
			const maskTexture = createTexture(context, maskImage);

			context.useProgram(program);
			bindGeometry(context, geometry);

			const uniforms = {
				uLogo: context.getUniformLocation(program, 'uLogo'),
				uMask: context.getUniformLocation(program, 'uMask'),
				uColor: context.getUniformLocation(program, 'uColor'),
				uReveal: context.getUniformLocation(program, 'uReveal'),
				uScale: context.getUniformLocation(program, 'uScale'),
				uOffset: context.getUniformLocation(program, 'uOffset')
			};

			const rgb = hexToRgb(color);
			context.uniform3f(uniforms.uColor, rgb[0], rgb[1], rgb[2]);

			context.activeTexture(context.TEXTURE0);
			context.bindTexture(context.TEXTURE_2D, logoTexture);
			context.uniform1i(uniforms.uLogo, 0);

			context.activeTexture(context.TEXTURE1);
			context.bindTexture(context.TEXTURE_2D, maskTexture);
			context.uniform1i(uniforms.uMask, 1);

			context.enable(context.BLEND);
			context.blendFunc(context.SRC_ALPHA, context.ONE_MINUS_SRC_ALPHA);

			let width = 1;
			let height = 1;

			const resize = () => {
				const nextWidth = Math.max(1, host.clientWidth);
				const nextHeight = Math.max(1, host.clientHeight);
				if (nextWidth === width && nextHeight === height) return;

				width = nextWidth;
				height = nextHeight;

				// На слабых устройствах ограничиваем плотность пикселей:
				// интро должно стартовать быстро даже на 3G.
				const budget = 2_200_000;
				const dpr = Math.min(
					window.devicePixelRatio || 1,
					2,
					Math.sqrt(budget / (width * height))
				);

				target.width = Math.max(1, Math.round(width * dpr));
				target.height = Math.max(1, Math.round(height * dpr));
				context.viewport(0, 0, target.width, target.height);
			};

			resize();
			resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(host);

			const started = performance.now();
			let announced = false;
			let completed = false;

			const frame = (now: number) => {
				if (disposed) return;

				const elapsed = (now - started) / 1000;
				const progress = clamp((elapsed - delay) / Math.max(0.1, revealDuration));
				const reveal = easeInOutCubic(progress) * 1.08;

				context.uniform1f(uniforms.uReveal, reveal);

				const { scaleX, scaleY } = fitLogo(width, height, fill);
				context.uniform2f(uniforms.uScale, scaleX, scaleY);
				context.uniform2f(uniforms.uOffset, 0, 0);

				context.clearColor(0, 0, 0, 0);
				context.clear(context.COLOR_BUFFER_BIT);
				context.drawArrays(context.TRIANGLES, 0, 6);

				if (!announced) {
					announced = true;
					onReady?.();
				}

				if (!completed && progress >= 1) {
					completed = true;
					onComplete?.();
				}

				raf = requestAnimationFrame(frame);
			};

			raf = requestAnimationFrame(frame);

			release = () => {
				context.deleteTexture(logoTexture);
				context.deleteTexture(maskTexture);
				context.deleteBuffer(geometry.buffer);
				context.deleteProgram(program);
				context.getExtension('WEBGL_lose_context')?.loseContext();
			};
		};

		void start();

		return () => {
			disposed = true;
			if (raf) cancelAnimationFrame(raf);
			raf = 0;
			resizeObserver?.disconnect();
			resizeObserver = null;
			release?.();
			release = null;
		};
	});

	onDestroy(() => {
		destroy?.();
		destroy = null;
	});
</script>

<div class={className} style={style} bind:this={container}>
	<canvas bind:this={canvas} class="block h-full w-full" aria-hidden="true"></canvas>
</div>
