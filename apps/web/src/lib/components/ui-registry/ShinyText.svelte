<script module lang="ts">
	import type { Snippet } from 'svelte';

	type Easing = 'smooth' | 'linear' | 'snappy';
	type Trigger = 'loop' | 'hover' | 'view';

	export type ShinyTextProps = {
		text?: string;
		children?: Snippet;
		color?: string;
		shineColor?: string;
		speed?: number;
		delay?: number;
		angle?: number;
		shineWidth?: number;
		softness?: number;
		bands?: number;
		glow?: number;
		direction?: 'left' | 'right';
		easing?: Easing;
		trigger?: Trigger;
		yoyo?: boolean;
		followPointer?: boolean;
		pauseOnHover?: boolean;
		disabled?: boolean;
		class?: string;
		style?: string;
	};

	const EASINGS: Record<Easing, (t: number) => number> = {
		linear: (t) => t,
		smooth: (t) => 0.5 - Math.cos(Math.PI * t) / 2,
		snappy: (t) => (t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2)
	};
	const TRIGGERS: Trigger[] = ['loop', 'hover', 'view'];
	const FALLOFF = [0, 0.2, 0.4, 0.6, 0.8, 1];

	const clamp = (value: number, min: number, max: number) =>
		Math.min(max, Math.max(min, value));

	let paint: CanvasRenderingContext2D | null = null;

	const parseColor = (value: string): number[] | null => {
		if (typeof document === 'undefined') return null;
		if (!paint) paint = document.createElement('canvas').getContext('2d');
		if (!paint) return null;
		paint.fillStyle = '#000000';
		paint.fillStyle = value;
		const resolved = paint.fillStyle;
		if (resolved.startsWith('#')) {
			return [1, 3, 5]
				.map((i) => parseInt(resolved.slice(i, i + 2), 16))
				.concat(1);
		}
		const parts = resolved.match(/[\d.]+/g);
		if (!parts || parts.length < 3) return null;
		return [
			Number(parts[0]),
			Number(parts[1]),
			Number(parts[2]),
			parts.length > 3 ? Number(parts[3]) : 1
		];
	};

	// Смешивание цветов с учётом гаммы и альфы
	const blend = (from: number[], to: number[], amount: number) => {
		const channel = (a: number, b: number) =>
			Math.round(
				Math.pow(
					Math.pow(a / 255, 2.2) * (1 - amount) + Math.pow(b / 255, 2.2) * amount,
					1 / 2.2
				) * 255
			);
		const alpha = from[3] * (1 - amount) + to[3] * amount;
		if (alpha <= 0) return 'rgba(0, 0, 0, 0)';
		const weigh = (a: number, b: number) =>
			(a * from[3] * (1 - amount) + b * to[3] * amount) / alpha;
		const [r, g, b] = [0, 1, 2].map((i) =>
			from[3] === to[3]
				? channel(from[i], to[i])
				: Math.round(weigh(from[i], to[i]))
		);
		return `rgba(${r}, ${g}, ${b}, ${Math.round(alpha * 1000) / 1000})`;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	let {
		text,
		children,
		color = '#b5b5b5',
		shineColor = '#ffffff',
		speed = 2,
		delay = 0,
		angle = 120,
		shineWidth = 40,
		softness = 0.8,
		bands = 1,
		glow = 0,
		direction = 'right',
		easing = 'smooth',
		trigger = 'loop',
		yoyo = false,
		followPointer = false,
		pauseOnHover = false,
		disabled = false,
		class: className = '',
		style = ''
	}: ShinyTextProps = $props();

	let rootEl: HTMLSpanElement;
	let glowEl = $state<HTMLSpanElement>();
	let sync: (() => void) | null = null;

	const settings = $derived({
		color,
		shineColor,
		speed: Math.max(0.1, speed),
		delay: Math.max(0, delay),
		angle,
		shineWidth: clamp(shineWidth, 2, 200),
		softness: clamp(softness, 0, 1),
		bands: clamp(Math.round(bands), 1, 3),
		glow: clamp(glow, 0, 1),
		sign: direction === 'right' ? 1 : -1,
		ease: EASINGS[easing] ?? EASINGS.smooth,
		trigger: TRIGGERS.includes(trigger) ? trigger : ('loop' as Trigger),
		yoyo,
		followPointer,
		pauseOnHover,
		disabled
	});

	onMount(() => {
		const root = rootEl;
		const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
		const anim = {
			pos: null as number | null,
			vel: 0,
			phase: 'idle' as 'idle' | 'sweep' | 'wait' | 'follow',
			from: 0,
			to: 0,
			start: 0,
			duration: 1,
			resume: 0,
			flip: false,
			inside: false,
			target: 0,
			visible: true,
			seen: false,
			colors: ''
		};
		let base: number[] | null = null;
		let shine: number[] | null = null;
		let clear: number[] | null = null;
		let raf = 0;
		let timer = 0;
		let last = 0;
		let alive = true;

		const extent = () =>
			settings.shineWidth / 2 + (settings.bands - 1) * settings.shineWidth * 1.3 + 2;
		const entry = () => (settings.sign > 0 ? -extent() : 100 + extent());
		const exit = () => (settings.sign > 0 ? 100 + extent() : -extent());
		const nearest = () => (anim.target < 50 ? -extent() : 100 + extent());

		const gradient = (pos: number, fill: number[], highlight: number[]) => {
			const s = settings;
			const half = s.shineWidth / 2;
			const core = half * (1 - s.softness);
			const fade = half - core;
			const stops: [number, number][] = [];
			for (let band = 0; band < s.bands; band++) {
				const center = pos - s.sign * band * s.shineWidth * 1.3;
				const strength = 1 - band * 0.28;
				for (const side of [-1, 1]) {
					for (const f of FALLOFF) {
						stops.push([
							center + side * (core + fade * (1 - f)),
							f * f * (3 - 2 * f) * strength
						]);
					}
				}
			}
			stops.sort((a, b) => a[0] - b[0]);
			const list = stops.map(
				([at, amount]) => `${blend(fill, highlight, amount)} ${at.toFixed(2)}%`
			);
			const edge = blend(fill, highlight, 0);
			return `linear-gradient(${s.angle}deg, ${edge} 0%, ${list.join(', ')}, ${edge} 100%)`;
		};

		const draw = () => {
			const s = settings;
			const key = `${s.color}|${s.shineColor}`;
			if (key !== anim.colors) {
				anim.colors = key;
				base = parseColor(s.color);
				shine = parseColor(s.shineColor);
				clear = shine ? [shine[0], shine[1], shine[2], 0] : null;
			}
			const solid = `linear-gradient(${s.color}, ${s.color})`;
			if (!base || !shine) {
				root.style.backgroundImage = solid;
				return;
			}
			if (anim.pos === null || s.disabled) {
				root.style.backgroundImage = solid;
				if (glowEl) glowEl.style.backgroundImage = 'none';
				return;
			}
			root.style.backgroundImage = gradient(anim.pos, base, shine);
			if (glowEl && clear) {
				glowEl.style.backgroundImage = gradient(anim.pos, clear, shine);
				glowEl.style.opacity = String(s.glow);
			}
		};

		const sweep = (from: number, to: number, now: number) => {
			const span = Math.abs(exit() - entry()) || 1;
			anim.phase = 'sweep';
			anim.from = from;
			anim.to = to;
			anim.start = now;
			anim.duration = settings.speed * 1000 * Math.max(0.15, Math.abs(to - from) / span);
		};

		const wake = () => {
			if (raf || !alive) return;
			window.clearTimeout(timer);
			timer = 0;
			last = performance.now();
			raf = requestAnimationFrame(tick);
		};

		const tick = (now: number) => {
			raf = 0;
			if (!alive) return;
			const s = settings;
			const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
			last = now;
			if (s.disabled) {
				anim.pos = null;
				anim.phase = 'idle';
				draw();
				return;
			}
			// Блик следует за курсором на пружине
			if (s.followPointer && anim.inside) {
				if (anim.pos === null) anim.pos = nearest();
				const stiffness = 220;
				anim.vel +=
					((anim.target - anim.pos) * stiffness - anim.vel * 2 * Math.sqrt(stiffness)) * dt;
				anim.pos += anim.vel * dt;
				anim.phase = 'follow';
				draw();
				raf = requestAnimationFrame(tick);
				return;
			}
			if (anim.phase === 'follow') {
				anim.vel = 0;
				sweep(anim.pos ?? nearest(), nearest(), now);
			}
			if (anim.phase === 'sweep') {
				if (s.pauseOnHover && anim.inside) {
					anim.start += dt * 1000;
					raf = requestAnimationFrame(tick);
					return;
				}
				const t = clamp((now - anim.start) / anim.duration, 0, 1);
				anim.pos = anim.from + (anim.to - anim.from) * s.ease(t);
				draw();
				if (t < 1) {
					raf = requestAnimationFrame(tick);
					return;
				}
				if (s.trigger !== 'loop' || reduce) {
					anim.phase = 'idle';
					anim.pos = null;
					draw();
					return;
				}
				anim.phase = 'wait';
				anim.resume = now + s.delay * 1000;
			}
			if (anim.phase === 'wait') {
				if (!anim.visible) return;
				if (now < anim.resume) {
					window.clearTimeout(timer);
					timer = window.setTimeout(wake, anim.resume - now);
					return;
				}
				if (s.yoyo) {
					anim.flip = !anim.flip;
					sweep(anim.flip ? exit() : entry(), anim.flip ? entry() : exit(), now);
				} else {
					sweep(entry(), exit(), now);
				}
				raf = requestAnimationFrame(tick);
				return;
			}
			if (anim.phase === 'idle' && s.trigger === 'loop' && !reduce && anim.visible) {
				anim.flip = false;
				sweep(entry(), exit(), now);
				raf = requestAnimationFrame(tick);
			}
		};

		// Позиция курсора вдоль оси градиента в процентах
		const locate = (event: PointerEvent) => {
			const rect = root.getBoundingClientRect();
			const radians = (settings.angle * Math.PI) / 180;
			const dx = Math.sin(radians);
			const dy = -Math.cos(radians);
			const length = Math.abs(rect.width * dx) + Math.abs(rect.height * dy) || 1;
			const along =
				(event.clientX - rect.left - rect.width / 2) * dx +
				(event.clientY - rect.top - rect.height / 2) * dy;
			return 50 + (along / length) * 100;
		};

		const onEnter = (event: PointerEvent) => {
			anim.inside = true;
			anim.target = locate(event);
			if (settings.disabled) return;
			if (settings.followPointer) {
				if (anim.pos === null) anim.pos = nearest();
			} else if (settings.trigger === 'hover' && anim.phase === 'idle' && !reduce) {
				sweep(entry(), exit(), performance.now());
			}
			wake();
		};
		const onMove = (event: PointerEvent) => {
			anim.target = locate(event);
			if (settings.followPointer) wake();
		};
		const onLeave = () => {
			anim.inside = false;
			wake();
		};

		const observer = new IntersectionObserver((entries) => {
			anim.visible = entries.some((item) => item.isIntersecting);
			if (!anim.visible) return;
			if (settings.trigger === 'view' && !anim.seen && !reduce && !settings.disabled) {
				anim.seen = true;
				sweep(entry(), exit(), performance.now());
			}
			wake();
		});
		observer.observe(root);

		root.addEventListener('pointerenter', onEnter);
		root.addEventListener('pointermove', onMove);
		root.addEventListener('pointerleave', onLeave);

		sync = () => {
			if (settings.disabled) {
				anim.pos = null;
				anim.phase = 'idle';
			} else if (settings.trigger !== 'loop' && anim.phase === 'wait') {
				anim.phase = 'idle';
				anim.pos = null;
			}
			draw();
			wake();
		};
		sync();

		return () => {
			alive = false;
			cancelAnimationFrame(raf);
			window.clearTimeout(timer);
			observer.disconnect();
			root.removeEventListener('pointerenter', onEnter);
			root.removeEventListener('pointermove', onMove);
			root.removeEventListener('pointerleave', onLeave);
			sync = null;
		};
	});

	// Перерисовка при изменении пропсов
	$effect(() => {
		// Read reactive dependencies before syncing the animation.
		[settings, style, className, glowEl].forEach(() => undefined);
		sync?.();
	});
</script>

{#snippet content()}{#if children}{@render children()}{:else}{text}{/if}{/snippet}

<span
	bind:this={rootEl}
	class="relative inline-block bg-no-repeat [background-size:100%_100%] bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] {className}"
	style="background-image: linear-gradient({color}, {color}); {style}"
	>{@render content()}{#if glow > 0}<span
			bind:this={glowEl}
			class="pointer-events-none absolute inset-0 select-none bg-no-repeat [background-size:100%_100%] bg-clip-text [-webkit-background-clip:text] [filter:blur(0.14em)]"
			aria-hidden="true">{@render content()}</span
		>{/if}</span
>
