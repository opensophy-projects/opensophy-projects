<script module lang="ts">
	export type LogoLoaderProps = {
		/** URL логотипа. По умолчанию — логотип проекта. */
		src?: string;
		/** URL маски прогресса: её яркость задаёт бегущую волну. */
		maskSrc?: string;
		/** Цвет логотипа в HEX. */
		color?: string;
		/** Доля меньшей стороны контейнера, которую занимает логотип. */
		fill?: number;
		/** Скорость бегущей волны. */
		speed?: number;
		/** Ширина светящейся полосы волны. */
		width?: number;
		/** Прозрачность непроявленных частей логотипа. */
		dim?: number;
		/** Сообщить родителю, когда первый кадр отрисован. */
		onReady?: () => void;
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
		createGeometry,
		createProgram,
		createTexture,
		fitLogo,
		hexToRgb,
		loadImage
	} from './logo-webgl';

	let {
		src = DEFAULT_LOGO_SRC,
		maskSrc = DEFAULT_LOGO_MASK_SRC,
		color = DEFAULT_LOGO_COLOR,
		fill = 0.95,
		speed = 0.32,
		width = 0.38,
		dim = 0.16,
		onReady,
		onError,
		class: className = '',
		style = ''
	}: LogoLoaderProps = $props();

	const FRAGMENT_SOURCE = `#version 300 es
	precision highp float;

	in vec2 vUv;
	out vec4 fragColor;

	uniform sampler2D uLogo;
	uniform sampler2D uMask;
	uniform vec3 uColor;
	uniform float uHead;
	uniform float uWidth;
	uniform float uDim;

	void main() {
		float mask = texture(uMask, vUv).r;
		float alpha = texture(uLogo, vUv).a;

		// Бегущая голова волны: расстояние от неё до каждого пикселя.
		float distance = fract(uHead - mask);
		float wave = 1.0 - smoothstep(0.0, uWidth, distance);
		wave = wave * wave * (3.0 - 2.0 * wave);

		float intensity = mix(uDim, 1.0, wave);
		float total = alpha * intensity;

		fragColor = vec4(uColor * total, total);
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
				fail(new Error('WebGL2 недоступен: индикатор загрузки не будет отрисован'));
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
				fail(new Error('Не удалось собрать шейдер индикатора загрузки'));
				return;
			}

			const geometry = createGeometry(context, program);
			if (!geometry) {
				context.deleteProgram(program);
				fail(new Error('Не удалось создать геометрию индикатора загрузки'));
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
				uHead: context.getUniformLocation(program, 'uHead'),
				uWidth: context.getUniformLocation(program, 'uWidth'),
				uDim: context.getUniformLocation(program, 'uDim'),
				uScale: context.getUniformLocation(program, 'uScale'),
				uOffset: context.getUniformLocation(program, 'uOffset')
			};

			const rgb = hexToRgb(color);
			context.uniform3f(uniforms.uColor, rgb[0], rgb[1], rgb[2]);
			context.uniform1f(uniforms.uWidth, width);
			context.uniform1f(uniforms.uDim, dim);

			context.activeTexture(context.TEXTURE0);
			context.bindTexture(context.TEXTURE_2D, logoTexture);
			context.uniform1i(uniforms.uLogo, 0);

			context.activeTexture(context.TEXTURE1);
			context.bindTexture(context.TEXTURE_2D, maskTexture);
			context.uniform1i(uniforms.uMask, 1);

			context.enable(context.BLEND);
			context.blendFunc(context.SRC_ALPHA, context.ONE_MINUS_SRC_ALPHA);

			let width_ = 1;
			let height_ = 1;

			const resize = () => {
				const nextWidth = Math.max(1, host.clientWidth);
				const nextHeight = Math.max(1, host.clientHeight);
				if (nextWidth === width_ && nextHeight === height_) return;

				width_ = nextWidth;
				height_ = nextHeight;

				const budget = 2_200_000;
				const dpr = Math.min(
					window.devicePixelRatio || 1,
					2,
					Math.sqrt(budget / (width_ * height_))
				);

				target.width = Math.max(1, Math.round(width_ * dpr));
				target.height = Math.max(1, Math.round(height_ * dpr));
				context.viewport(0, 0, target.width, target.height);
			};

			resize();
			resizeObserver = new ResizeObserver(resize);
			resizeObserver.observe(host);

			const started = performance.now();
			let announced = false;

			const frame = (now: number) => {
				if (disposed) return;

				const elapsed = (now - started) / 1000;
				context.uniform1f(uniforms.uHead, elapsed * speed);

				const { scaleX, scaleY } = fitLogo(width_, height_, fill);
				context.uniform2f(uniforms.uScale, scaleX, scaleY);
				context.uniform2f(uniforms.uOffset, 0, 0);

				context.clearColor(0, 0, 0, 0);
				context.clear(context.COLOR_BUFFER_BIT);
				context.drawArrays(context.TRIANGLES, 0, 6);

				if (!announced) {
					announced = true;
					onReady?.();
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
