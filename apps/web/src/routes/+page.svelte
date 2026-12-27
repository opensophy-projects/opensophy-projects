<script lang="ts">
  import { onMount, type Component } from "svelte";
  import SiteMenu from "$lib/components/ui-registry/SiteMenu.svelte";
  import LogoCarousel from "$lib/components/ui-registry/logo-carousel.svelte";
  import Badge from "$lib/components/ui-registry/Badge.svelte";
  import ShieldInfinity from "$lib/components/ui-registry/ShieldInfinity.svelte";
  import Phosphor from "$lib/components/ui-registry/Phosphor.svelte";
  import Terminal from "$lib/components/ui-registry/Terminal.svelte";
  import Radar from "$lib/components/ui-registry/Radar.svelte";
  import ArcFlame from "$lib/components/ui-registry/ArcFlame.svelte";
  import Svelosophy from "$lib/components/ui-registry/Svelosophy.svelte";
  import CardSection from "$lib/components/ui-registry/CardSection.svelte";
  import FeatureCards from "$lib/components/ui-registry/FeatureCards.svelte";
  import GlowHorizon from "$lib/components/ui-registry/glowhorizon.svelte";
  import NeumorphicCard from "$lib/components/ui-registry/NeumorphicCard.svelte";
  import AsciiSweep from "$lib/components/ui-registry/AsciiSweep.svelte";
  import { contactsState } from "$lib/stores/contacts.svelte";


  // ─── Порядок загрузки hero ────────────────────────────────────
  // 1. Постер ASCII-логотипа — предзагружается первым (hooks.server.ts).
  // 2. Огонь по дуге — лёгкий WebGL без библиотек, входит в основной бандл
  //    страницы и загорается сразу после гидрации, на любой сети.
  // 3. Живой 3D-логотип (three.js) и курсор — догружаются после загрузки
  //    страницы; на медленной сети и в режиме экономии трафика не грузятся,
  //    постер остаётся на месте.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type LazyComponent = Component<any> | null;
  let AsciiObject = $state<LazyComponent>(null);
  let GhostCursor = $state<LazyComponent>(null);
  // Живой ASCII-рендер отрисован — статичный постер можно убрать
  let logoLive = $state(false);

  type NetworkInformation = { saveData?: boolean; effectiveType?: string };

  function shouldLoadEffects() {
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    if (connection?.saveData) return false;
    if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function loadEffects() {
    // Каждый эффект независим: сбой одной загрузки не ломает остальные
    void import("$lib/components/ui-registry/AsciiObject.svelte")
      .then((m) => (AsciiObject = m.default))
      .catch(() => undefined);
    void import("$lib/components/ui-registry/GhostCursor.svelte")
      .then((m) => (GhostCursor = m.default))
      .catch(() => undefined);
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
      description:
        "Проектировщик и интегратор комплексных систем безопасности и связи",
    },
    {
      name: "Ziree Medical",
      description:
        "Китайский производитель высокотехнологичного медицинского оборудования и устройств фототерапии",
      logo: "/zireelogo.png",
    },
  ];

  // Мобильный режим: крупнее ASCII-лого и всегда карусель партнёров
  let isMobile = $state(false);
  // Телефон (< 768px): без GhostCursor, без текста и кнопок в hero
  let isPhone = $state(false);
  // Помещаются ли все логотипы в одну строку (проверяется по скрытой копии)
  let fits = $state(true);
  let sponsorsEl = $state<HTMLElement | undefined>();
  let measureEl = $state<HTMLElement | undefined>();

  // Hero: ASCII-логотип. GhostCursor плавно гаснет, когда курсор приближается к нему
  let logoEl = $state<HTMLElement | undefined>();
  let ghostOpacity = $state(1);

  // Дуга hero: ArcFlame берёт из неё эллипс, по которому горит огонь
  let arcEl = $state<HTMLElement | undefined>();

  // Карусель: всегда на мобильном, на ПК — только если логотипы не помещаются
  const useCarousel = $derived(isMobile || !fits);
  const groupSize = $derived(isMobile ? 1 : 2);

  function measureSponsors() {
    if (!sponsorsEl || !measureEl) return;
    fits = measureEl.offsetWidth <= sponsorsEl.clientWidth;
  }

  function smoothstep(edge0: number, edge1: number, x: number) {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  let rafId = 0;
  function onPointerMove(e: PointerEvent) {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (!logoEl) return;
      const l = logoEl.getBoundingClientRect();
      if (!l.width || !l.height) return;
      const cx = l.left + l.width / 2;
      const cy = l.top + l.height / 2;
      // Нормированное эллиптическое расстояние: 1 = край логотипа
      const dx = (e.clientX - cx) / (l.width / 2);
      const dy = (e.clientY - cy) / (l.height / 2);
      const d = Math.hypot(dx, dy);
      // Внутри логотипа (d < 0.6) — полностью погашен, к d = 1.5 плавно возвращается
      ghostOpacity = smoothstep(0.6, 1.5, d);
    });
  }

  onMount(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    isMobile = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      isMobile = e.matches;
    };
    mq.addEventListener("change", onChange);

    const phoneMq = window.matchMedia("(max-width: 767px)");
    isPhone = phoneMq.matches;
    const onPhoneChange = (e: MediaQueryListEvent) => {
      isPhone = e.matches;
    };
    phoneMq.addEventListener("change", onPhoneChange);

    const ro = new ResizeObserver(measureSponsors);
    if (sponsorsEl) ro.observe(sponsorsEl);
    if (measureEl) ro.observe(measureEl);
    measureSponsors();

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Эффекты — только после полной загрузки страницы и в свободное время
    let effectsTimer = 0;
    const scheduleEffects = () => {
      if (!shouldLoadEffects()) return;
      effectsTimer = window.setTimeout(loadEffects, 200);
    };
    if (document.readyState === "complete") scheduleEffects();
    else window.addEventListener("load", scheduleEffects, { once: true });

    return () => {
      window.clearTimeout(effectsTimer);
      window.removeEventListener("load", scheduleEffects);
      mq.removeEventListener("change", onChange);
      phoneMq.removeEventListener("change", onPhoneChange);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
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

  // ─── Свайпы в кейсах ──────────────────────────────────────────
  // У AsciiSweep две панели: следующий пункт кладётся в скрытую, затем свайп
  const sweeps = $state([
    { label: "Как я работаю", items: workSteps, slots: [0, 1], side: 0, busy: false, last: 0 },
    { label: "Почему выбирают Opensophy", items: workBenefits, slots: [0, 1], side: 0, busy: false, last: 0 },
  ]);

  function swipe(card: (typeof sweeps)[number], step: 1 | -1) {
    if (card.busy) return;
    card.busy = true;
    card.last = Date.now();
    card.slots[1 - card.side] = (card.slots[card.side] + step + card.items.length) % card.items.length;
    // AsciiSweep переснимает изменённую панель примерно через 500 мс
    window.setTimeout(() => (card.side = 1 - card.side), 650);
    window.setTimeout(() => (card.busy = false), 1900);
  }

  onMount(() => {
    for (const card of sweeps) card.last = Date.now();
    // После ручного листания отсчёт начинается заново
    const timer = window.setInterval(() => {
      for (const card of sweeps) if (Date.now() - card.last >= 6000) swipe(card, 1);
    }, 500);
    return () => window.clearInterval(timer);
  });

  // Цвет пламени совпадает с акцентом сайта (#f43f5e)
  const flameColor: [number, number, number] = [0.956, 0.247, 0.369];
</script>

<a
  href="#main-content"
  class="sr-only fixed top-3 left-3 z-100 bg-foreground px-4 py-2 text-sm text-background-inset focus:not-sr-only"
>
  Skip to main content
</a>

<main
  id="main-content"
  tabindex="-1"
  class="relative flex flex-col w-full min-h-dvh items-center bg-background"
>
  <SiteMenu />

  <!-- Hero Section -->
  <section
    class="hero-section relative flex w-full items-center justify-center"
    style="--ghost-opacity: {ghostOpacity};"
  >
    <!-- Изогнутое свечение (горизонт) -->
    <div class="hero-card" aria-hidden="true">
      <div class="hero-halo"></div>
      <div class="hero-arc" bind:this={arcEl}></div>
      <!-- Огонь по дуге: эллипс берётся из .hero-arc -->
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

    {#if GhostCursor && !isPhone}
      <GhostCursor color="#f43f5e" zIndex={1} class="hero-ghost" />
    {/if}

    <div class="hero-inner">
      <h1 class="hero-lead">
        <span class="text-foreground">opensophy</span>
        <span class="hero-lead-line text-accent">Мастерская DevSecOps</span>
      </h1>

      <div class="hero-logo" bind:this={logoEl}>
        <!-- Статичный постер: есть в HTML с первого байта и не зависит от JS -->
        <picture class="hero-poster" class:hero-poster-hidden={logoLive}>
          <source media="(max-width: 1023px)" srcset="/logo-ascii-narrow.webp" />
          <img
            src="/logo-ascii-wide.webp"
            alt="Логотип Opensophy, собранный из ASCII-символов"
            decoding="async"
            fetchpriority="high"
            draggable="false"
          />
        </picture>
        {#if AsciiObject}
          <AsciiObject
            src="/logo-1024.png"
            ascii={true}
            colored={false}
            color="#f43f5e"
            highlight="#f43f5e"
            background=""
            cellSize={isMobile ? 8 : 9}
            contrast={1.5}
            exposure={1}
            scale={isMobile ? 5 : 4}
            orbit={false}
            autoRotate={false}
            rotationIntensity={0.5}
            floatIntensity={isMobile ? 1.5 : 2.5}
            floatSpeed={1.6}
            class="hero-logo-canvas {logoLive ? '' : 'hero-logo-canvas-pending'}"
            onLoad={() => {
              // Два кадра на отрисовку модели, затем плавная смена постера
              requestAnimationFrame(() => requestAnimationFrame(() => (logoLive = true)));
            }}
          />
        {/if}
      </div>

      <div class="services-actions hero-actions">
        <button
          type="button"
          class="services-action services-action-primary"
          onclick={() => contactsState.open()}>Контакты</button
        >
        <a class="services-action" href="/solutions">Услуги</a>
      </div>
    </div>
  </section>

  <!-- Sponsors Section -->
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

  <!-- Services showcase -->
  <section class="component-showcase" aria-label="О проекте">
    <h2 class="section-overline"><Badge variant="accent">О Opensophy</Badge></h2>
    <div class="component-grid">
      <article class="component-cell">
        <div class="component-visual component-visual-shield">
          <ShieldInfinity accent="#f43f5e" width="100%" />
        </div>
        <div class="component-copy">
          <h3>Автоматизирую защиту бизнеса</h3>
          <p>
            <span class="text-strong">Настраиваю системы так, чтобы они автоматически проверяли код и конфигурации</span>
            <span class="text-accent">на каждом этапе разработки и поставки.</span> Применяю методы машинного обучения для выявления новых угроз и автоматизации защитных реакций.
          </p>
        </div>
      </article>
      <article class="component-cell">
        <div class="component-visual component-visual-phosphor">
          <Phosphor accent="#f43f5e" width="100%" showControls={false} />
        </div>
        <div class="component-copy">
          <h3>Автоматизирую повторяющиеся задачи</h3>
          <p>
            <span class="text-strong">Настраиваю автоматическую выгрузку отчётов, рассылку уведомлений и проверку данных:</span>
            <span class="text-accent">рутина будет выполняться сама по расписанию,</span> а я смогу сосредоточиться на задачах, требующих экспертного внимания.
          </p>
        </div>
      </article>
      <article class="component-cell">
        <div class="component-visual component-visual-svelosophy">
          <Svelosophy width="100%" />
        </div>
        <div class="component-copy">
          <h3>Проектирую современные интерфейсы</h3>
          <p>
            <span class="text-strong">Создаю удобные и отзывчивые интерфейсы на базе собственной библиотеки Svelosophy.</span> Использую готовые компоненты, интерактивную графику и анимации, чтобы <span class="text-accent">ускорить разработку без ущерба для качества.</span>
          </p>
        </div>
      </article>
      <article class="component-cell">
        <div class="component-visual component-visual-terminal">
          <Terminal accent="#f43f5e" width="100%" showControls={false} />
        </div>
        <div class="component-copy">
          <h3>Разрабатываю продукты и решаю технические проблемы</h3>
          <p>
            <span class="text-strong">Разрабатываю платформы и внутренние инструменты, настраиваю серверы и устраняю сбои.</span> Если система тормозит или не запускается —
            <span class="text-accent">найду причину и налажу работу.</span>
          </p>
        </div>
      </article>
      <article class="component-cell">
        <div class="component-visual component-visual-radar">
          <Radar scope="self" />
        </div>
        <div class="component-copy">
          <h3>Нахожу уязвимости и помогаю снижать риски</h3>
          <p>
            <span class="text-strong">Провожу технический и процессный аудит вашей инфраструктуры и процессов,</span>
            <span class="text-accent">чтобы обнаружить слабые места и помочь устранить их до того, как они приведут к инцидентам или проблемам с требованиями.</span>
          </p>
        </div>
      </article>
    </div>
  </section>
  <!-- How we work -->
  <NeumorphicCard
    variant="inset"
    background="var(--accent)"
    radius={0}
    padding={0}
    class="accent-section"
  >
    <GlowHorizon
      variant="bottom"
      opacity={0.28}
      colors={["var(--accent)", "color-mix(in srgb, var(--accent) 55%, white)", "white"]}
    />
    <GlowHorizon
      variant="top"
      opacity={0.22}
      colors={["var(--accent)", "color-mix(in srgb, var(--accent) 55%, black)", "black"]}
    />
    <section class="work-content" aria-labelledby="work-heading">
      <h2 id="work-heading" class="section-overline"><Badge variant="default">Как я работаю</Badge></h2>
      <FeatureCards cards={workSteps} separate class="work-features" />
      <section class="benefits-content" aria-labelledby="benefits-heading">
        <h2 id="benefits-heading" class="section-overline"><Badge variant="default">Почему выбирают Opensophy</Badge></h2>
        <FeatureCards cards={workBenefits} separate class="work-features" />
      </section>
    </section>
  </NeumorphicCard>

  <section class="cases-section" aria-labelledby="cases-heading">
    <h2 id="cases-heading" class="section-overline"><Badge variant="accent">Мои кейсы</Badge></h2>
    <div class="cases-layout">
      <div class="cases-center">
        <CardSection variant="cases" />
      </div>

      <div class="cases-side cases-left">
        <article class="case-card">
          <div class="case-inner">
            <div class="case-art"><Phosphor accent="#f43f5e" width="100%" showControls={false} /></div>
            <p class="case-overline">Автоматизация защиты и задач</p>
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
              <section class="case-swipe">
                <div class="case-head">
                  <p class="case-overline">{card.label}</p>
                  <button type="button" class="case-arrow" aria-label="{card.label}: назад" onclick={() => swipe(card, -1)}>‹</button>
                  <button type="button" class="case-arrow" aria-label="{card.label}: вперёд" onclick={() => swipe(card, 1)}>›</button>
                </div>
                <div class="case-stage">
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

{#snippet sweepPanel(item: { title: string; description: string })}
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
    position: relative;
    min-height: 40rem;
    padding: 6rem 0 5rem;
    --arc-rx: 82.5%;
    --arc-ry: 21rem;
    --arc-cy: calc(100% + 17rem);
    --ghost-opacity: 1;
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
    -webkit-mask-image: linear-gradient(
      to bottom,
      #000 calc(100% - 6rem),
      rgba(0, 0, 0, 0.85) calc(100% - 4.8rem),
      rgba(0, 0, 0, 0.5) calc(100% - 3rem),
      rgba(0, 0, 0, 0.15) calc(100% - 1.2rem),
      transparent 100%
    );
    mask-image: linear-gradient(
      to bottom,
      #000 calc(100% - 6rem),
      rgba(0, 0, 0, 0.85) calc(100% - 4.8rem),
      rgba(0, 0, 0, 0.5) calc(100% - 3rem),
      rgba(0, 0, 0, 0.15) calc(100% - 1.2rem),
      transparent 100%
    );
  }

  /* Затухания — по плавной кривой с промежуточными точками: на больших
     тёмных экранах обычный двухточечный градиент даёт видимые полосы */
  .hero-halo {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(
        ellipse 75% 55% at 50% 100%,
        rgba(244, 63, 94, 0.500) 0.0%,
        rgba(244, 63, 94, 0.496) 7.2%,
        rgba(244, 63, 94, 0.471) 14.4%,
        rgba(244, 63, 94, 0.418) 21.6%,
        rgba(244, 63, 94, 0.341) 28.8%,
        rgba(244, 63, 94, 0.250) 36.0%,
        rgba(244, 63, 94, 0.159) 43.2%,
        rgba(244, 63, 94, 0.082) 50.4%,
        rgba(244, 63, 94, 0.029) 57.6%,
        rgba(244, 63, 94, 0.004) 64.8%,
        rgba(244, 63, 94, 0.000) 72.0%
      ),
      radial-gradient(
        ellipse 100% 70% at 50% 100%,
        rgba(244, 63, 94, 0.120) 0.0%,
        rgba(244, 63, 94, 0.119) 7.5%,
        rgba(244, 63, 94, 0.113) 15.0%,
        rgba(244, 63, 94, 0.100) 22.5%,
        rgba(244, 63, 94, 0.082) 30.0%,
        rgba(244, 63, 94, 0.060) 37.5%,
        rgba(244, 63, 94, 0.038) 45.0%,
        rgba(244, 63, 94, 0.020) 52.5%,
        rgba(244, 63, 94, 0.007) 60.0%,
        rgba(244, 63, 94, 0.001) 67.5%,
        rgba(244, 63, 94, 0.000) 75.0%
      );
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
    border-top: 1px solid rgba(253, 164, 175, 0.85);
    box-shadow:
      0 -2px 14px rgba(253, 164, 175, 0.55),
      0 -10px 40px rgba(244, 63, 94, 0.55),
      0 -28px 90px rgba(244, 63, 94, 0.3),
      inset 0 3px 22px rgba(244, 63, 94, 0.35);
    pointer-events: none;
  }

  :global(.dark) .hero-halo {
    opacity: 0.9;
  }

  /* Три колонки на ПК: текст слева, ASCII-логотип по центру, кнопки справа */
  .hero-inner {
    position: relative;
    z-index: 10;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr);
    align-items: center;
    column-gap: clamp(1rem, 3vw, 3rem);
    row-gap: 0;
    width: calc(100% - 2rem);
    max-width: 90rem;
    margin: 0 auto;
    padding: 0 1.25rem;
  }

  :global(.hero-ghost) {
    opacity: var(--ghost-opacity, 1);
    transition: opacity 250ms ease-out;
    -webkit-mask-image: radial-gradient(
      ellipse var(--arc-rx) var(--arc-ry) at 50% var(--arc-cy),
      transparent 99%,
      #000 100%
    );
    mask-image: radial-gradient(
      ellipse var(--arc-rx) var(--arc-ry) at 50% var(--arc-cy),
      transparent 99%,
      #000 100%
    );
  }

  .hero-lead {
    margin: 0;
    font-size: clamp(1.75rem, 3.5vw, 2.6rem);
    font-weight: 500;
    line-height: 1.4;
    color: var(--foreground-muted);
    grid-column: 1;
    grid-row: 1;
    align-self: center;
  }

  .hero-lead-line {
    display: block;
  }

  /* Кнопки уходят в правую колонку */
  .services-actions.hero-actions {
    grid-column: 3;
    grid-row: 1;
    align-self: center;
    justify-content: flex-end;
    flex-wrap: wrap;
  }

  .hero-logo {
    position: relative;
    width: 100%;
    justify-self: center;
    grid-column: 2;
    grid-row: 1;
    align-self: center;
    height: clamp(22rem, 34vw, 36rem);
    color: var(--accent);
  }

  :global(.hero-logo-canvas) {
    position: absolute !important;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    transition: opacity 500ms ease-out;
  }

  :global(.hero-logo-canvas-pending) {
    opacity: 0;
  }

  .hero-poster {
    position: absolute;
    inset: 0;
    pointer-events: none;
    transition: opacity 500ms ease-out;
  }

  .hero-poster img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    user-select: none;
  }

  .hero-poster-hidden {
    opacity: 0;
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

    .hero-arc {
      top: calc(100% - 7rem);
      width: 220%;
      height: 26rem;
    }

    .hero-inner {
      grid-template-columns: 1fr;
      width: 100%;
      padding: 0 1rem;
      row-gap: 0.5rem;
    }

    .hero-lead {
      grid-column: 1;
      grid-row: auto;
      align-self: auto;
      text-align: center;
    }

    .hero-logo {
      grid-column: 1;
      grid-row: auto;
      align-self: auto;
      justify-self: center;
      height: clamp(18rem, 88vw, 26rem);
    }

    .services-actions.hero-actions {
      grid-column: 1;
      grid-row: auto;
      align-self: auto;
      justify-content: center;
      margin-top: 0.5rem;
    }
  }

  @media (max-width: 767px) {
    .hero-lead {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }

    .services-actions.hero-actions {
      display: none;
    }
  }

  /* ─── Sponsors ─────────────────────────────────────────────── */
  .sponsors-section {
    padding-top: 1.25rem;
    padding-bottom: 5rem;
  }

  .sponsors-wrap {
    position: relative;
    /* Скрытая копия логотипов для замера шире экрана: обрезаем по горизонтали,
       иначе на мобильных страницу можно сдвинуть вбок */
    overflow-x: clip;
    display: flex;
    justify-content: center;
    min-height: 7.5rem;
  }

  .sponsors-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4rem;
  }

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
    padding: 0 0.5rem;
    outline: none;
    opacity: 0.85;
    transition: opacity 150ms ease-out;
  }

  .sponsor:hover,
  .sponsor:focus-visible,
  .sponsor:focus {
    opacity: 1;
  }

  .sponsor-logo {
    display: block;
    height: 7rem;
    width: auto;
    max-width: none;
    object-fit: contain;
    filter: brightness(0);
  }

  :global(.dark) .sponsor-logo {
    filter: none;
  }

  .client-wordmark {
    font-size: 2.1rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    white-space: nowrap;
    color: #202024;
  }

  :global(html.dark) .client-wordmark {
    color: #f5f5f5;
  }

  @media (max-width: 1023px) {
    .sponsor-logo {
      height: 6rem;
    }
    .client-wordmark {
      font-size: 1.9rem;
    }
  }

  .sponsor-tip {
    position: absolute;
    top: calc(100% + 0.25rem);
    left: 50%;
    z-index: 20;
    width: max-content;
    max-width: min(16rem, 80vw);
    padding: 0.55rem 0.7rem;
    border-radius: 0.5rem;
    background: var(--foreground);
    color: var(--background);
    font-size: 0.8rem;
    line-height: 1.35;
    text-align: center;
    white-space: normal;
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, -4px);
    transition: opacity 150ms ease-out, transform 150ms ease-out;
  }

  .sponsor:hover .sponsor-tip,
  .sponsor:focus .sponsor-tip,
  .sponsor:focus-visible .sponsor-tip {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  /* ─── About us ─────────────────────────────────────────────── */


  /* ─── Component showcase ─────────────────────────────────── */
  .component-showcase {
    width: 100%;
    max-width: none;
    margin: 0 auto;
    padding: 0.5rem clamp(1rem, 2.2vw, 2.5rem) clamp(3rem, 6vw, 6rem);
    box-sizing: border-box;
  }

  /* Keep all five cards on one row on desktop; wrap only on smaller screens. */
  .component-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    align-items: start;
    gap: 2.5rem clamp(1rem, 1.8vw, 2rem);
    width: 100%;
    max-width: 110rem;
    margin-inline: auto;
  }

  .component-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    gap: 1.25rem;
  }

  .component-visual {
    display: grid;
    place-items: center;
    width: 100%;
    max-width: 24rem;
    aspect-ratio: 1 / 1;
    min-width: 0;
  }

  /* Phosphor and Terminal have a flex wrapper that must not shrink to
     the intrinsic size of their percentage-width SVG. */
  .component-visual :global(.hl-wrap) {
    width: 100%;
    min-width: 0;
    height: 100%;
    justify-content: center;
  }

  .component-visual :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
  }

  .component-visual-radar {
    --hl-ink: var(--foreground);
    --hl-surface: var(--background);
    --hl-rim: var(--accent);
    --hl-accent: #f43f5e;
  }

  .component-copy {
    width: 100%;
    min-width: 0;
    text-align: left;
    overflow-wrap: anywhere;
  }

  .component-copy h3 {
    margin: 0 0 0.75rem;
    color: var(--foreground);
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.025em;
  }

  .component-copy p {
    margin: 0;
    color: var(--foreground-muted);
    font-size: 1.125rem;
    font-weight: 500;
    line-height: 1.6;
    letter-spacing: -0.02em;
  }

  .component-copy .text-strong {
    color: var(--foreground);
  }

  .component-copy .text-accent {
    color: var(--accent);
  }

  @media (min-width: 768px) and (max-width: 1023px) {
    .component-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .component-cell {
      grid-column: span 2;
    }

    .component-cell:last-child {
      grid-column: 2 / span 2;
    }
  }

  @media (max-width: 767px) {
    .component-showcase {
      padding-inline: 1rem;
    }

    .component-grid {
      grid-template-columns: 1fr;
      gap: 3rem;
    }

    .component-copy {
      max-width: 38rem;
      margin-inline: auto;
    }
  }

  :global(.accent-section) {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    width: 100%;
    min-height: 0;
    height: auto;
    flex: none;
    display: block;
  }

  .work-content {
    position: relative;
    z-index: 1;
    width: min(100%, 76rem);
    min-width: 0;
    margin-inline: auto;
    box-sizing: border-box;
    padding: clamp(2.5rem, 5vw, 4rem) clamp(1.25rem, 5vw, 4rem) 2rem;
  }

  .work-content :global(.work-features) {
    margin-top: 2rem;
  }

  @media (min-width: 768px) {
    .work-content :global(.work-features > .grid) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 767px) {
    .work-content :global(.work-features > .grid) {
      grid-template-columns: 1fr;
    }
  }

  .benefits-content {
    margin-top: clamp(2.5rem, 5vw, 4rem);
  }

  .cases-section {
    width: 100%;
    min-width: 0;
    max-width: 126rem;
    box-sizing: border-box;
    padding: clamp(3rem, 6vw, 5rem) clamp(1rem, 2vw, 2rem);
    background: var(--background);
  }

  .cases-section .section-overline {
    margin-bottom: 2rem;
  }

  /* Узкие экраны: кейсы сверху, новые карточки под ними */
  .cases-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
    max-width: 68rem;
    margin-inline: auto;
  }

  .cases-center { min-width: 0; }

  .cases-side {
    display: contents;
  }

  .cases-center,
  .case-nav {
    grid-column: 1 / -1;
  }

  @media (min-width: 640px) {
    .cases-layout { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .case-card {
    display: flex;
    min-width: 0;
    min-height: 18rem;
    padding: 5px;
    border: 1px solid color-mix(in srgb, var(--foreground) 6%, var(--background));
    border-radius: 0.75rem;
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
    border-radius: 0.5rem;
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


  .case-stack {
    gap: 0.75rem;
  }


  .case-stack section > p:last-child {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.55;
    color: var(--foreground-muted);
  }

  .case-stack h3 {
    margin: 0.4rem 0;
  }

  .case-stack > section {
    flex: 1 1 0;
    min-height: max-content;
  }

  .case-head {
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .case-head .case-overline {
    flex: 1;
    min-width: 0;
  }

  .case-arrow {
    flex: none;
    width: 2rem;
    height: 2rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: var(--background-inset);
    color: var(--foreground);
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }

  .case-arrow:hover { border-color: var(--accent); }

  .case-arrow:focus-visible {
    outline: 2px solid var(--foreground);
    outline-offset: 2px;
  }

  .case-swipe {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .case-stage {
    position: relative;
    flex: 1;
    min-height: 8rem;
  }


  .case-stage :global(.case-sweep) {
    position: absolute !important;
    inset: 0;
  }

  .case-stage :global(.case-sweep > div) {
    background-color: var(--background) !important;
  }

  .case-panel p {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.55;
    color: var(--foreground-muted);
  }


  .case-overline {
    margin: 0;
    font: 700 0.78rem/1.4 monospace;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--foreground-muted);
  }

  .case-inner h3 {
    margin: 0.75rem 0 0.5rem;
    font-size: 1.35rem;
    font-weight: 600;
    line-height: 1.3;
    color: var(--foreground);
  }

  .case-inner > p:last-child {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.55;
    color: var(--foreground-muted);
  }

  .case-art {
    display: grid;
    place-items: center;
    align-self: center;
    width: 100%;
    max-width: 18rem;
    aspect-ratio: 1 / 1;
    min-height: 0;
    position: relative;
  }

  .case-art :global(.hl-wrap) {
    position: absolute;
    inset: 0;
    justify-content: center;
  }

  .case-art :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .case-nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "services contact"
      "articles terms"
      "ui privacy";
    gap: 0.75rem;
  }

  .case-nav .services-action {
    min-width: 0;
    min-height: 4rem;
    text-align: center;
    font-family: inherit;
    font-size: 1.05rem;
  }

  .case-nav .cases-contact-button {
    grid-area: contact;
    font-size: 1.4rem;
    font-weight: 500;
  }

  .case-btn-services { grid-area: services; }
  .case-btn-articles { grid-area: articles; }
  .case-btn-ui { grid-area: ui; }
  .case-btn-terms { grid-area: terms; }
  .case-btn-privacy { grid-area: privacy; }

  .case-nav .services-action:focus-visible {
    outline: 2px solid var(--foreground);
    outline-offset: 3px;
  }

  /* Широкий экран: три колонки, боковые ряды в пропорциях центральных карточек */
  @media (min-width: 1440px) {
    .cases-layout {
      grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr) minmax(0, 1fr);
      grid-template-areas: "left center right";
      max-width: 120rem;
    }
    .cases-center { grid-area: center; grid-column: auto; }
    .case-card { min-height: 0; }
    /* на широком экране рисунок занимает только свободное место в карточке */
    .case-art { flex: 1; aspect-ratio: auto; max-height: 18rem; }
    .case-art :global(svg) { transform: scale(1.8); }
    .case-nav {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: "contact" "services" "articles" "ui" "terms" "privacy";
      grid-template-rows: 2fr repeat(5, 1fr);
    }
    .cases-right .case-nav { grid-column: auto; grid-row: 1 / -1; }
    .cases-left { grid-area: left; }
    .cases-right { grid-area: right; }
    .cases-side {
      /* высоту ряда задаёт только центр, боковые колонки подстраиваются */
      height: 0;
      min-height: 100%;
      display: grid;
      gap: 0.75rem;
      min-width: 0;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(min-content, 312fr) minmax(0, 547fr);
      grid-auto-rows: auto;
    }
  }

  /* ─── Section Layout ───────────────────────────────────────── */
  .section-overline {
    display: flex;
    justify-content: center;
    text-align: center;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--foreground-muted);
    margin-bottom: 1rem;
  }

  .services-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1.25rem;
    justify-content: center;
  }

  .services-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding: 0.7rem 1rem;
    border-radius: var(--radius-sm, 0.55rem);
    border: 1px solid var(--border);
    background: var(--background-inset);
    color: var(--foreground);
    font-size: 0.9rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }

  .services-action-primary {
    border-color: transparent;
    background: var(--accent);
    color: #fff;
  }
</style>