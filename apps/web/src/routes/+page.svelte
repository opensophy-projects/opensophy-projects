<script lang="ts">
  import { onMount } from "svelte";
  import ElectricLogo from "$lib/components/ui-registry/Electriclogo.svelte";
  import SiteMenu from "$lib/components/ui-registry/SiteMenu.svelte";
  import LogoCarousel from "$lib/components/ui-registry/logo-carousel.svelte";
  import Badge from "$lib/components/ui-registry/Badge.svelte";
  import Phosphor from "$lib/components/ui-registry/Phosphor.svelte";
  import ArcFlame from "$lib/components/ui-registry/ArcFlame.svelte";
  import CaseCards from "$lib/components/ui-registry/CaseCards.svelte";
  import AsciiSweep from "$lib/components/ui-registry/AsciiSweep.svelte";
  import { themeStore } from "$lib/stores/theme.svelte";
  import { contactsState } from "$lib/stores/contacts.svelte";

  let animateLogo = $state(false);
  type NetworkInformation = { saveData?: boolean; effectiveType?: string };

  function shouldLoadEffects() {
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    if (!window.WebGL2RenderingContext || connection?.saveData) return false;
    if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // ─── Партнёры проекта ─────────────────────────────────────────
  type Sponsor = { name: string; description: string; logo?: string };

  const sponsors: Sponsor[] = [
    {
      name: "RUVDS",
      description: "Российский хостинг-провайдер и международный облачный сервис",
      logo: "/ruvds-logo.png",
    },
    {
      name: "Кондор",
      description: "Проектировщик и интегратор комплексных систем безопасности и связи",
    },
    {
      name: "Ziree Medical",
      description: "Китайский производитель высокотехнологичного медицинского оборудования и устройств фототерапии",
      logo: "/zireelogo.png",
    },
  ];

  let isMobile = $state(false);
  let fits = $state(true);
  let sponsorsEl = $state<HTMLElement | undefined>();
  let measureEl = $state<HTMLElement | undefined>();
  let arcEl = $state<HTMLElement | undefined>();

  const useCarousel = $derived(isMobile || !fits);
  const groupSize = $derived(isMobile ? 1 : 2);

  function measureSponsors() {
    if (!sponsorsEl || !measureEl) return;
    fits = measureEl.offsetWidth <= sponsorsEl.clientWidth;
  }

  onMount(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    isMobile = mq.matches;
    const onChange = (e: MediaQueryListEvent) => (isMobile = e.matches);
    mq.addEventListener("change", onChange);

    animateLogo = shouldLoadEffects();
    const ro = new ResizeObserver(measureSponsors);
    if (sponsorsEl) ro.observe(sponsorsEl);
    if (measureEl) ro.observe(measureEl);
    measureSponsors();

    return () => {
      mq.removeEventListener("change", onChange);
      ro.disconnect();
    };
  });

  const workSteps = [
    {
      icon: "chat" as const,
      title: "Подбираю решение",
      description: "Обсуждаю ваши задачи и подбираю услуги, которые действительно нужны вашему проекту.",
    },
    {
      icon: "document" as const,
      title: "Согласовываю условия",
      description: "Заключаю договор, определяю точные границы работ, сроки и стоимость.",
    },
    {
      icon: "processing" as const,
      title: "Передаю результат",
      description: "Выполняю согласованные работы и передаю готовое решение, оформленный отчёт или другой предусмотренный договором результат.",
    },
  ];

  const workBenefits = [
    {
      title: "Win-win подход",
      icon: "contracts" as const,
      description: "Подбираю решения, выгодные обеим сторонам, чтобы сотрудничество приносило реальную пользу.",
    },
    {
      title: "Чёткие договорённости",
      icon: "document" as const,
      description: "Заранее фиксирую объём работ, сроки и обязательства сторон, чтобы избежать недопонимания.",
    },
    {
      title: "Прозрачная стоимость",
      icon: "triage" as const,
      description: "Согласовываю стоимость до начала работ, а дополнительные расходы обсуждаю отдельно.",
    },
  ];

  // ─── Переключаемые карточки в кейсах ──────────────────────────
  type SweepItem = { title: string; description: string };
  type SweepCard = {
    label: string;
    items: SweepItem[];
    slots: [number, number];
    side: 0 | 1;
    busy: boolean;
    last: number;
  };

  const sweeps = $state<SweepCard[]>([
    { label: "Как я работаю", items: workSteps, slots: [0, 1], side: 0, busy: false, last: 0 },
    { label: "Почему выбирают Opensophy", items: workBenefits, slots: [0, 1], side: 0, busy: false, last: 0 },
  ]);

  function swipe(card: SweepCard, step: 1 | -1) {
    if (card.busy) return;

    const hiddenSide = (1 - card.side) as 0 | 1;
    const nextIndex = (card.slots[card.side] + step + card.items.length) % card.items.length;

    card.busy = true;
    card.last = Date.now();
    card.slots[hiddenSide] = nextIndex;

    // Сначала скрытая панель получает новое содержимое, затем запускается свайп
    window.setTimeout(() => {
      card.side = hiddenSide;
    }, 650);

    window.setTimeout(() => {
      card.busy = false;
      card.last = Date.now();
    }, 1900);
  }

  onMount(() => {
    for (const card of sweeps) card.last = Date.now();
    const timer = window.setInterval(() => {
      for (const card of sweeps) {
        if (!card.busy && Date.now() - card.last >= 6000) swipe(card, 1);
      }
    }, 500);
    return () => window.clearInterval(timer);
  });

  const flameColor: [number, number, number] = [0.956, 0.247, 0.369];
</script>

<a
  href="#main-content"
  class="sr-only fixed top-3 left-3 z-100 bg-foreground px-4 py-2 text-sm text-background-inset focus:not-sr-only"
>
  Skip to main content
</a>

<main id="main-content" tabindex="-1" class="relative flex flex-col w-full min-h-dvh items-center bg-background">
  <SiteMenu />

  <section class="hero-section relative flex w-full items-center justify-center">
    <div class="hero-card" aria-hidden="true">
      <div class="hero-halo"></div>
      <div class="hero-arc" bind:this={arcEl}></div>
      <ArcFlame
        arc={arcEl}
        color={flameColor}
        height={isMobile ? 110 : 170}
        intensity={0.85}
        turbulence={0.6}
        melt={6}
        sparks={1.8}
        smoke={1.3}
        rim={3}
      />
    </div>

    {#key themeStore.isDark}
      <ElectricLogo
        class="hero-electric"
        posterSrc="/logo-electric.webp"
        staticOnly={!animateLogo}
        atmosphere
        fog={0}
        color="#f43f5e"
        glowColor="#f43f5e"
        speed={0.7}
        intensity={themeStore.isDark ? 1 : 0.95}
        solidFill={!themeStore.isDark}
        thickness={themeStore.isDark ? 1.5 : 1.35}
        glow={themeStore.isDark ? 0 : 0.22}
        strands={4}
        arcs={themeStore.isDark ? 2 : 3.5}
        interactive={false}
        theme={themeStore.isDark ? "dark" : "light"}
      />
    {/key}
  </section>

  <section class="sponsors-section w-full max-w-5xl mx-auto px-4">
    <p class="section-overline"><Badge variant="default">Мне доверяют</Badge></p>
    <div class="sponsors-wrap" bind:this={sponsorsEl}>
      <div class="sponsors-measure" bind:this={measureEl} aria-hidden="true" inert>
        {#each sponsors as s (s.name)}
          <span class="sponsor">{@render sponsorFace(s)}</span>
        {/each}
      </div>
      {#if useCarousel}
        <LogoCarousel items={sponsors} count={groupSize}>
          {#snippet children(item: Sponsor)}
            {@render sponsor(item)}
          {/snippet}
        </LogoCarousel>
      {:else}
        <div class="sponsors-row">
          {#each sponsors as s (s.name)}
            {@render sponsor(s)}
          {/each}
        </div>
      {/if}
    </div>
  </section>

  <section class="cases-section" aria-labelledby="cases-heading">
    <h2 id="cases-heading" class="section-overline"><Badge variant="accent">О Opensophy</Badge></h2>
    <div class="cases-layout">
      <div class="cases-center"><CaseCards /></div>

      <div class="cases-side cases-left">
        <article class="case-card">
          <div class="case-inner">
            <div class="case-art"><Phosphor accent="#f43f5e" width="100%" showControls={false} /></div>
            <p class="case-overline">DevSecOps</p>
            <h3>Автоматизирую защиту и рутину</h3>
            <p>Настраиваю автоматическую проверку кода и конфигураций на каждом этапе разработки и поставки, а машинное обучение помогает выявлять новые угрозы и реагировать на них. Отчёты, уведомления и проверки данных запускаю по расписанию.</p>
          </div>
        </article>

        <article class="case-card">
          <div class="case-inner case-stack">
            <section>
              <p class="case-overline">Стоимость услуг</p>
              <h3>Индивидуальная оценка</h3>
              <p>Все услуги оцениваются индивидуально: стоимость зависит от задачи, объёма работ и сроков. Напишите мне — подготовлю оценку под ваш проект.</p>
            </section>

            {#each sweeps as card (card.label)}
              <section class="case-swipe" aria-label={card.label}>
                <div class="case-head">
                  <p class="case-overline">{card.label}</p>
                  <button
                    type="button"
                    class="case-arrow"
                    aria-label="{card.label}: назад"
                    aria-controls="sweep-{card.label}"
                    disabled={card.busy}
                    onclick={() => swipe(card, -1)}
                  >‹</button>
                  <button
                    type="button"
                    class="case-arrow"
                    aria-label="{card.label}: вперёд"
                    aria-controls="sweep-{card.label}"
                    disabled={card.busy}
                    onclick={() => swipe(card, 1)}
                  >›</button>
                </div>
                <div class="case-stage" id="sweep-{card.label}">
                  <AsciiSweep class="case-sweep" index={card.side} directional={false} color="#f43f5e" duration={1.2} scale={1.5}>
                    {@render sweepPanel(card.items[card.slots[0]])}
                    {#snippet alternate()}
                      {@render sweepPanel(card.items[card.slots[1]])}
                    {/snippet}
                  </AsciiSweep>
                </div>
              </section>
            {/each}
          </div>
        </article>
      </div>

      <div class="cases-side cases-right">
        <nav class="case-nav" aria-label="Контакты, услуги и политики">
          <button type="button" class="services-action services-action-primary cases-contact-button" onclick={() => contactsState.open()}>Контакты</button>
          <a class="services-action case-btn-services" href="/solutions">Посмотреть услуги</a>
          <a class="services-action case-btn-articles" href="/article">Посмотреть статьи</a>
          <a class="services-action case-btn-ui" href="/components/overview">Посмотреть UI-компоненты</a>
          <a class="services-action case-btn-terms" href="/service-policy">Политика услуг</a>
          <a class="services-action case-btn-privacy" href="/data-policy">Политика конфиденциальности</a>
        </nav>
      </div>
    </div>
  </section>
</main>

{#snippet sweepPanel(item: SweepItem)}
  <div class="case-panel">
    <h3>{item.title}</h3>
    <p>{item.description}</p>
  </div>
{/snippet}

{#snippet sponsorFace(s: Sponsor)}
  {#if s.logo}
    <img src={s.logo} alt={s.name} class="sponsor-logo" loading="lazy" decoding="async" />
  {:else}
    <span class="client-wordmark">{s.name}</span>
  {/if}
{/snippet}

{#snippet sponsor(s: Sponsor)}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="sponsor" tabindex="0" role="group" aria-label="{s.name}: {s.description}">
    {@render sponsorFace(s)}
    <span class="sponsor-tip" role="tooltip">{s.description}</span>
  </div>
{/snippet}

<style>
  /* ─── Hero ─────────────────────────────────────────────────── */
  .hero-section {
    isolation: isolate;
    position: relative;
    min-height: 40rem;
    padding: 6rem 0 5rem;
    --arc-rx: 82.5%;
    --arc-ry: 21rem;
    --arc-cy: calc(100% + 17rem);
    --electric-mask: radial-gradient(ellipse var(--arc-rx) var(--arc-ry) at 50% var(--arc-cy), transparent 99%, black 100%);
  }

  /* Keep the header legible over the moving layers. */
  :global(html:not(.dark)) main :global([data-slot="header"]) {
    --color-foreground-muted: var(--foreground);
  }

  @media (max-width: 767px) {
    main :global([data-slot="header"]) {
      gap: 0.5rem;
      --color-foreground-muted: var(--foreground);
    }
    main :global([data-slot="logo"] span) {
      font-weight: 600;
      letter-spacing: normal;
    }
  }

  .hero-card {
    position: absolute;
    top: 0;
    bottom: -4rem;
    left: 0;
    right: 0;
    width: 100%;
    overflow: hidden;
    box-shadow: none;
    pointer-events: none;
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 6rem), rgba(0, 0, 0, 0.85) calc(100% - 4.8rem), rgba(0, 0, 0, 0.5) calc(100% - 3rem), rgba(0, 0, 0, 0.15) calc(100% - 1.2rem), transparent 100%);
    mask-image: linear-gradient(to bottom, #000 calc(100% - 6rem), rgba(0, 0, 0, 0.85) calc(100% - 4.8rem), rgba(0, 0, 0, 0.5) calc(100% - 3rem), rgba(0, 0, 0, 0.15) calc(100% - 1.2rem), transparent 100%);
  }

  .hero-halo {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(ellipse 75% 55% at 50% 100%, rgba(244,63,94,.500) 0%, rgba(244,63,94,.496) 7.2%, rgba(244,63,94,.471) 14.4%, rgba(244,63,94,.418) 21.6%, rgba(244,63,94,.341) 28.8%, rgba(244,63,94,.250) 36%, rgba(244,63,94,.159) 43.2%, rgba(244,63,94,.082) 50.4%, rgba(244,63,94,.029) 57.6%, rgba(244,63,94,.004) 64.8%, transparent 72%),
      radial-gradient(ellipse 100% 70% at 50% 100%, rgba(244,63,94,.120) 0%, rgba(244,63,94,.119) 7.5%, rgba(244,63,94,.113) 15%, rgba(244,63,94,.100) 22.5%, rgba(244,63,94,.082) 30%, rgba(244,63,94,.060) 37.5%, rgba(244,63,94,.038) 45%, rgba(244,63,94,.020) 52.5%, rgba(244,63,94,.007) 60%, rgba(244,63,94,.001) 67.5%, transparent 75%);
  }

  .hero-arc {
    position: absolute;
    left: 50%;
    top: calc(100% - 8rem);
    width: 165%;
    height: 42rem;
    transform: translateX(-50%);
    border-radius: 50%;
    background: var(--background);
    border-top: 1px solid rgba(253,164,175,.85);
    box-shadow: 0 -2px 14px rgba(253,164,175,.55), 0 -10px 40px rgba(244,63,94,.55), 0 -28px 90px rgba(244,63,94,.3), inset 0 3px 22px rgba(244,63,94,.35);
    pointer-events: none;
  }

  :global(.dark) .hero-halo { opacity: .9; }

  :global(html:not(.dark)) .hero-section :global(.hero-electric) {
    --electric-poster: url("/logo-electric-light.webp");
  }

  :global(.dark) .hero-section :global(.hero-electric) {
    /* Compensate for Electriclogo tone mapping on both the poster and live canvas. */
    filter: brightness(0.76) hue-rotate(8deg) saturate(2.2);
  }

  .hero-section :global(.hero-electric) {
    flex: none;
    width: min(calc(100% - 2rem), clamp(22rem, 34vw, 36rem));
    height: auto;
    aspect-ratio: 1;
    z-index: 2;
  }

  @media (max-width: 1023px) {
    .hero-section {
      min-height: 0;
      padding-top: 5rem;
      padding-bottom: 5rem;
      --arc-rx: 110%;
      --arc-ry: 13rem;
      --arc-cy: calc(100% + 10rem);
    }
    .hero-arc { top: calc(100% - 7rem); width: 220%; height: 26rem; }
    .hero-section :global(.hero-electric) {
      width: min(calc(100% - 2rem), 26rem);
    }
  }

  /* ─── Sponsors ─────────────────────────────────────────────── */
  .sponsors-section { position: relative; padding-top: 1.25rem; padding-bottom: 5rem; }
  .sponsors-wrap {
    position: relative;
    overflow-x: clip;
    display: flex;
    justify-content: center;
    min-height: 7.5rem;
  }
  .sponsors-row { display: flex; align-items: center; justify-content: center; gap: 4rem; }
  .sponsors-measure {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    gap: 4rem;
    width: max-content;
    visibility: hidden;
    pointer-events: none;
  }
  .sponsor {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 7.5rem;
    padding: 0 .5rem;
    outline: none;
    opacity: .85;
    transition: opacity 150ms ease-out;
  }
  .sponsor:hover, .sponsor:focus-visible, .sponsor:focus { opacity: 1; }
  .sponsor-logo {
    display: block;
    height: 7rem;
    width: auto;
    max-width: none;
    object-fit: contain;
    filter: brightness(0);
  }
  :global(.dark) .sponsor-logo { filter: none; }
  .client-wordmark {
    font-size: 2.1rem;
    font-weight: 600;
    letter-spacing: -.01em;
    white-space: nowrap;
    color: #202024;
  }
  :global(html.dark) .client-wordmark { color: #f5f5f5; }
  @media (max-width: 1023px) {
    .sponsor-logo { height: 6rem; }
    .client-wordmark { font-size: 1.9rem; }
  }
  .sponsor-tip {
    position: absolute;
    top: calc(100% + .25rem);
    left: 50%;
    z-index: 20;
    width: max-content;
    max-width: min(16rem, 80vw);
    padding: .55rem .7rem;
    border-radius: .5rem;
    background: var(--foreground);
    color: var(--background);
    font-size: .8rem;
    line-height: 1.35;
    text-align: center;
    white-space: normal;
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, -4px);
    transition: opacity 150ms ease-out, transform 150ms ease-out;
  }
  .sponsor:hover .sponsor-tip, .sponsor:focus .sponsor-tip, .sponsor:focus-visible .sponsor-tip {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  .cases-section {
    width: 100%;
    min-width: 0;
    max-width: 126rem;
    box-sizing: border-box;
    padding: clamp(3rem, 6vw, 5rem) clamp(1rem, 2vw, 2rem);
    background: var(--background);
  }
  .cases-section .section-overline { margin-bottom: 2rem; }
  .cases-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: .75rem;
    max-width: 68rem;
    margin-inline: auto;
  }
  .cases-center { min-width: 0; }
  .cases-side { display: contents; }
  .cases-center, .case-nav { grid-column: 1 / -1; }
  @media (min-width: 640px) {
    .cases-layout { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .case-card {
    display: flex;
    min-width: 0;
    min-height: 18rem;
    padding: 5px;
    border: 1px solid color-mix(in srgb, var(--foreground) 6%, var(--background));
    border-radius: .75rem;
    background: color-mix(in srgb, var(--foreground) 2%, var(--background));
  }
  .case-inner {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    padding: 1rem;
    border: 2px solid color-mix(in srgb, var(--foreground) 6%, var(--background));
    border-top-color: color-mix(in srgb, var(--foreground) 10%, var(--background));
    border-radius: .5rem;
    background: var(--background);
  }
  :global(html:not(.dark)) .case-card {
    border-color: color-mix(in srgb, var(--foreground) 9%, var(--background));
    background: color-mix(in srgb, var(--foreground) 6%, var(--background));
  }
  :global(html:not(.dark)) .case-inner {
    border-width: 1px;
    border-color: color-mix(in srgb, var(--foreground) 9%, var(--background));
    border-bottom-color: color-mix(in srgb, var(--foreground) 25%, var(--background));
  }
  .case-stack { gap: .75rem; }
  .case-stack section > p:last-child { margin: 0; font-size: 1.05rem; line-height: 1.55; color: var(--foreground-muted); }
  .case-stack h3 { margin: .4rem 0; }
  .case-stack > section { flex: 1 1 0; min-height: max-content; }
  .case-head { display: flex; align-items: center; gap: .35rem; }
  .case-head .case-overline { flex: 1; min-width: 0; }
  .case-arrow {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: .5rem;
    background: var(--background-inset);
    color: var(--foreground);
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    transition: border-color 150ms ease, background 150ms ease, opacity 150ms ease;
  }
  .case-arrow:hover:not(:disabled) { border-color: var(--accent); }
  .case-arrow:focus-visible { outline: 2px solid var(--foreground); outline-offset: 2px; }
  .case-swipe { display: flex; flex-direction: column; gap: .4rem; min-width: 0; }
  .case-stage { position: relative; flex: 1; min-height: 8rem; min-width: 0; overflow: hidden; }
  .case-arrow:disabled { opacity: .45; cursor: wait; }
  .case-stage :global(.case-sweep) { position: absolute !important; inset: 0; width: 100%; height: 100%; }
  .case-stage :global(.case-sweep > div) { background-color: var(--background) !important; }
  .case-panel { width: 100%; min-width: 0; }
  .case-panel h3 { margin: 0 0 .5rem; }
  .case-panel p { margin: 0; font-size: 1.05rem; line-height: 1.55; color: var(--foreground-muted); }
  .case-overline {
    margin: 0;
    font: 700 .78rem/1.4 monospace;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--foreground-muted);
  }
  .case-inner h3 { margin: .75rem 0 .5rem; font-size: 1.35rem; font-weight: 600; line-height: 1.3; color: var(--foreground); }
  .case-inner > p:last-child { margin: 0; font-size: 1.05rem; line-height: 1.55; color: var(--foreground-muted); }

  /* Phosphor: контейнер задаёт квадрат, SVG не увеличивается transform-ом */
  .case-art {
    display: grid;
    place-items: center;
    align-self: center;
    width: 100%;
    max-width: 18rem;
    aspect-ratio: 1 / 1;
    min-height: 0;
    position: relative;
    overflow: hidden;
  }
  .case-art :global(.hl-wrap) {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
  }
  .case-art :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
    transform: none !important;
  }

  .case-nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas: "services contact" "articles terms" "ui privacy";
    gap: .75rem;
  }
  .case-nav .services-action { min-width: 0; min-height: 4rem; text-align: center; font-family: inherit; font-size: 1.05rem; }
  .case-nav .cases-contact-button { grid-area: contact; font-size: 1.4rem; font-weight: 500; }
  .case-btn-services { grid-area: services; }
  .case-btn-articles { grid-area: articles; }
  .case-btn-ui { grid-area: ui; }
  .case-btn-terms { grid-area: terms; }
  .case-btn-privacy { grid-area: privacy; }
  .case-nav .services-action:focus-visible { outline: 2px solid var(--foreground); outline-offset: 3px; }

  @media (min-width: 1440px) {
    .cases-layout {
      grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr) minmax(0, 1fr);
      grid-template-areas: "left center right";
      max-width: 120rem;
    }
    .cases-center { grid-area: center; grid-column: auto; }
    .case-card { min-height: 0; }
    .case-art { flex: 0 1 18rem; aspect-ratio: 1 / 1; max-height: 18rem; }
    .case-nav {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: "contact" "services" "articles" "ui" "terms" "privacy";
      grid-template-rows: 2fr repeat(5, 1fr);
    }
    .cases-right .case-nav { grid-column: auto; grid-row: 1 / -1; }
    .cases-left { grid-area: left; }
    .cases-right { grid-area: right; }
    .cases-side {
      height: 0;
      min-height: 100%;
      display: grid;
      gap: .75rem;
      min-width: 0;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(min-content, 312fr) minmax(0, 547fr);
      grid-auto-rows: auto;
    }
  }

  /* Левая колонка: заполняет высоту целиком, текст не вылезает */
  @media (min-width: 1440px) {
    .cases-side.cases-left { height: auto; min-height: 0; grid-template-rows: minmax(min-content, 312fr) minmax(min-content, 547fr); }
    .cases-left .case-inner { padding: .75rem .9rem; }
    /* Иллюстрация занимает всё свободное место верхней карточки */
    .cases-left .case-art { flex: 1 1 0; aspect-ratio: auto; min-height: 5rem; max-height: 18rem; }
    .cases-left .case-inner:not(.case-stack) { justify-content: center; }
    .cases-left .case-stack { gap: .5rem; }
    .cases-left .case-stack > section { flex: 0 0 auto; }
    /* Свайпы делят остаток высоты нижней карточки */
    .cases-left .case-stack > .case-swipe { flex: 1 0 auto; }
    .cases-left .case-stage { flex: 1 0 8.25rem; min-height: 8.25rem; }
    .cases-left .case-inner h3 { margin: .35rem 0; font-size: 1.2rem; }
    .cases-left .case-inner p:not(.case-overline) { margin: 0; font-size: .98rem; line-height: 1.5; }
    .cases-left .case-arrow { width: 1.9rem; height: 1.9rem; font-size: 1.3rem; }
    .cases-left .case-swipe { gap: .25rem; }
  }

  /* ─── Section Layout ───────────────────────────────────────── */
  .section-overline {
    display: flex;
    justify-content: center;
    text-align: center;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: .14em;
    text-transform: uppercase;
    color: var(--foreground-muted);
    margin-bottom: 1rem;
  }
  .services-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding: .7rem 1rem;
    border-radius: var(--radius-sm, .55rem);
    border: 1px solid var(--border);
    background: var(--background-inset);
    color: var(--foreground);
    font-size: .9rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }
  .services-action-primary { border-color: transparent; background: var(--accent); color: #fff; }
</style>