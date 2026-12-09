<script module lang="ts">
	export type SiteIntroProps = {
		/** Показывать интро только при первом визите за сессию. */
		once?: boolean;
		/** Ключ хранения отметки о первом визите. */
		storageKey?: string;
		/** Принудительно показать интро, игнорируя сохранённую отметку. */
		force?: boolean;
		/** Текст подсказки под логотипом. */
		hint?: string;
		/** URL постера логотипа до запуска WebGL. */
		poster?: string;
		/** CSS-классы обёртки. */
		class?: string;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import LogoReveal from '$lib/components/ui-registry/LogoReveal.svelte';
	import LogoLoader from '$lib/components/ui-registry/LogoLoader.svelte';

	let {
		once = true,
		storageKey = 'opensophy-intro-seen',
		force = false,
		hint = 'Загружаем сайт',
		poster = '/logo-intro.webp',
		class: className = ''
	}: SiteIntroProps = $props();

	/**
	 * Интро отрисовывается на сервере: экран с логотипом появляется сразу,
	 * ещё до загрузки скриптов — на 3G это критично. Скрипт в `app.html`
	 * ставит `data-intro-seen` на `<html>`, если визит уже был, а критические
	 * стили убирают экран без мигания. У самого оверлея нет анимации
	 * появления: он должен быть непрозрачным с первого кадра.
	 */
	let allowed = $state(true);
	/** Логотип проявлен — экран можно убирать. */
	let revealed = $state(false);
	/** WebGL готов и рисует кадры. */
	let webglReady = $state(false);
	/** Страница загрузилась полностью. */
	let pageReady = $state(false);
	/** WebGL недоступен: показываем статичный логотип и не блокируем сайт. */
	let fallback = $state(false);

	const readSeen = (): boolean => {
		try {
			return window.sessionStorage.getItem(storageKey) === '1';
		} catch {
			return false;
		}
	};

	const writeSeen = () => {
		try {
			window.sessionStorage.setItem(storageKey, '1');
		} catch {
			// Приватный режим может запрещать хранилище — не критично.
		}
	};

	onMount(() => {
		// Отметка ставится скриптом в `app.html` до гидрации, поэтому
		// экран уже скрыт стилями и здесь мы лишь синхронизируем состояние.
		const seen =
			once && (document.documentElement.dataset.introSeen === '1' || readSeen());

		if (seen && !force) {
			document.documentElement.dataset.introSeen = '1';
			allowed = false;
			return;
		}

		// `force` или `once={false}` должны показать интро, даже если
		// критический CSS успел спрятать его по сохранённой отметке.
		delete document.documentElement.dataset.introSeen;

		const onLoad = () => {
			pageReady = true;
		};

		if (document.readyState === 'complete') {
			pageReady = true;
		} else {
			window.addEventListener('load', onLoad, { once: true });
		}

		return () => {
			window.removeEventListener('load', onLoad);
		};
	});

	// Экран убираем, когда выполнены оба условия: логотип проявлен
	// и страница загрузилась.
	const shouldClose = $derived(allowed && revealed && pageReady);

	$effect(() => {
		if (!shouldClose) return;

		// Отметку о визите сохраняем сразу, а `data-intro-seen` ставим
		// только после завершения анимации — иначе критический CSS
		// спрячет оверлей мгновенно и красивого исчезновения не будет.
		writeSeen();

		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const exitDuration = reduceMotion ? 80 : 980;

		const timer = window.setTimeout(() => {
			document.documentElement.dataset.introSeen = '1';
			allowed = false;
		}, exitDuration);

		return () => window.clearTimeout(timer);
	});

	const handleError = () => {
		// Без WebGL показываем статичный логотип и сразу отпускаем страницу.
		fallback = true;
		revealed = true;
	};
</script>

{#if allowed}
	<div
		class="site-intro fixed inset-0 z-200 flex items-center justify-center bg-background {className}"
		class:site-intro-done={shouldClose}
		aria-label="Загрузка сайта"
		aria-busy={!shouldClose}
	>
		<!-- Мягкое акцентное свечение за логотипом: на завершении оно
		     расширяется и растворяется, открывая страницу. -->
		<div class="site-intro-aura" aria-hidden="true"></div>

		<div
			class="site-intro-logo relative flex h-56 w-56 items-center justify-center sm:h-72 sm:w-72"
		>
			{#if fallback}
				<img
					src={poster}
					alt="Opensophy"
					class="h-full w-full object-contain"
					decoding="async"
				/>
			{:else}
				<!-- Постер виден до первого кадра WebGL: логотип есть в HTML
				     с первого байта и не зависит от загрузки скриптов. -->
				<img
					src={poster}
					alt="Opensophy"
					class="site-intro-poster h-full w-full object-contain"
					class:site-intro-poster-hidden={webglReady}
					decoding="async"
				/>
				<div class="site-intro-canvas absolute inset-0" class:site-intro-canvas-ready={webglReady}>
					<LogoReveal
						class="h-full w-full"
						revealDuration={2.4}
						onReady={() => (webglReady = true)}
						onComplete={() => (revealed = true)}
						onError={handleError}
					/>
				</div>
			{/if}
		</div>

		{#if !revealed}
			<div class="site-intro-progress absolute bottom-16 left-1/2 -translate-x-1/2">
				<LogoLoader class="h-10 w-10" dim={0.12} />
			</div>
		{/if}

		<p
			class="site-intro-hint absolute bottom-8 left-1/2 -translate-x-1/2 text-xs tracking-[0.18em] text-foreground-muted uppercase transition-opacity duration-500"
			class:site-intro-hint-hidden={shouldClose}
		>
			{hint}
		</p>
	</div>
{/if}

<style>
	.site-intro {
		/* Оверлей непрозрачен сразу: никакой анимации входа, из-за которой
		   сайт успевал мелькнуть под интро на первом кадре. */
		overflow: hidden;
		contain: layout paint;
	}

	.site-intro-aura {
		position: absolute;
		top: 50%;
		left: 50%;
		width: min(42rem, 90vw);
		aspect-ratio: 1;
		transform: translate(-50%, -50%) scale(0.9);
		border-radius: 50%;
		background: radial-gradient(
			circle,
			color-mix(in srgb, var(--accent, #f43f5e) 14%, transparent) 0%,
			transparent 64%
		);
		opacity: 0.4;
		animation: site-intro-aura-pulse 6s ease-in-out infinite;
		transition:
			opacity 360ms ease-out,
			transform 720ms cubic-bezier(0.22, 1, 0.36, 1);
		pointer-events: none;
	}

	:global(html.dark) .site-intro-aura {
		display: none;
	}

	.site-intro-done {
		/* Сначала гаснет логотип, затем плавно растворяется фон. */
		animation: site-intro-leave 720ms cubic-bezier(0.22, 1, 0.36, 1) 180ms both;
		pointer-events: none;
	}

	.site-intro-done .site-intro-logo {
		animation: site-intro-logo-out 420ms cubic-bezier(0.4, 0, 0.8, 0.4) both;
	}

	.site-intro-done .site-intro-aura {
		opacity: 0;
		transform: translate(-50%, -50%) scale(1.7);
	}

	.site-intro-progress {
		transition: opacity 220ms ease-out;
	}

	.site-intro-done .site-intro-progress {
		opacity: 0;
	}

	.site-intro-poster {
		transition: opacity 240ms ease-out;
	}

	.site-intro-poster-hidden {
		opacity: 0;
	}

	.site-intro-canvas {
		opacity: 0;
		transition: opacity 240ms ease-out;
	}

	.site-intro-canvas-ready {
		opacity: 1;
	}

	.site-intro-hint-hidden {
		opacity: 0;
	}

	@keyframes site-intro-leave {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
			visibility: hidden;
		}
	}

	@keyframes site-intro-logo-out {
		from {
			opacity: 1;
			transform: scale(1);
		}
		to {
			opacity: 0;
			transform: scale(1.08);
		}
	}

	@keyframes site-intro-aura-pulse {
		0%,
		100% {
			opacity: 0.34;
		}
		50% {
			opacity: 0.58;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-intro-done,
		.site-intro-done .site-intro-logo {
			animation-duration: 1ms;
			animation-delay: 0ms;
		}

		.site-intro-aura {
			animation: none;
		}
	}
</style>
