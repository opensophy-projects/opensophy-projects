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
	 * ставит `data-intro-seen` на `<html>`, если визит уже был, и CSS
	 * убирает экран без мигания.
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
			document.documentElement.dataset.introSeen === '1' ||
			(once ? readSeen() : false);

		if (seen && !force) {
			allowed = false;
			return;
		}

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
		if (shouldClose) {
			writeSeen();
			document.documentElement.dataset.introSeen = '1';
		}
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
		<div class="relative flex h-56 w-56 items-center justify-center sm:h-72 sm:w-72">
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
			<div class="absolute bottom-16 left-1/2 -translate-x-1/2">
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
		animation: site-intro-enter 320ms ease-out both;
	}

	.site-intro-done {
		animation: site-intro-leave 520ms ease-in both;
		pointer-events: none;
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

	@keyframes site-intro-enter {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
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

	@media (prefers-reduced-motion: reduce) {
		.site-intro,
		.site-intro-done {
			animation-duration: 1ms;
		}
	}
</style>
