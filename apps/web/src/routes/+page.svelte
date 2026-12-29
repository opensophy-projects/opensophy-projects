<script lang="ts">
  import { onMount } from "svelte";
  import ElectricLogo from "$lib/components/ui-registry/Electriclogo.svelte";
  import SiteMenu from "$lib/components/ui-registry/SiteMenu.svelte";
  import LogoCarousel from "$lib/components/ui-registry/logo-carousel.svelte";
  import Badge from "$lib/components/ui-registry/Badge.svelte";
  import ArcFlame from "$lib/components/ui-registry/ArcFlame.svelte";
  import ShinyText from "$lib/components/ui-registry/ShinyText.svelte";
  import CardProject from "$lib/components/ui-registry/CardProject.svelte";
  import FlameWrap from "$lib/components/ui-registry/FlameWrap.svelte";
  import AsciiShape, { type Shape } from "$lib/components/ui-registry/AsciiShape.svelte";
  import { themeStore } from "$lib/stores/theme.svelte";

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

  type FocusArea = {
    title: string;
    description: string;
    shape: Shape;
    rightShade?: number;
    size?: number;
  };

  const focusAreas: FocusArea[] = [
    {
      title: "Разработка",
      description:
        "Создаём NGFW, современные интерфейсы и LLM-помощника для DevOps. Инструменты, которые делают управление инфраструктурой быстрым и удобным.",
      shape: "planet",
    },
    {
      title: "Безопасность",
      description:
        "Встраиваем защиту в каждый этап — от кода до деплоя и эксплуатации. Автоматизируем проверки и внедряем безопасность по максимуму.",
      shape: "infinity",
      rightShade: 0.9,
    },
    {
      title: "Эксплуатация",
      description:
        "Поддерживаем инфраструктуру: мониторинг, логирование, обновления, бэкапы и реакция на инциденты. Автоматизируем рутину для стабильной работы сервисов.",
      shape: "cube",
      rightShade: 0.9,
      size: 1.18,
    },
  ];

  const shapeColorsDark: [string, string, string] = ["#901639", "#f43f5e", "#fda4af"];
  const shapeColorsLight: [string, string, string] = ["#4c0519", "#be123c", "#f43f5e"];
  const flameColor: [number, number, number] = [0.956, 0.247, 0.369];

  let hoveredCard = $state<string | null>(null);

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

    <ElectricLogo
      class="hero-electric"
      posterSrc="/logo-electric.webp"
      staticOnly={!animateLogo}
      color="#f43f5e"
      glowColor="#f43f5e"
      speed={0.7}
      intensity={1.1}
      solidFill={false}
      thickness={1.5}
      glow={0}
      strands={1}
      drift={0}
      arcs={3}
      interactive={false}
      theme="dark"
    />
  </section>

  <section class="sponsors-section w-full max-w-5xl mx-auto px-4">
    <p class="section-overline"><Badge variant="accent">Мне доверяют</Badge></p>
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

  <section id="about" class="about-section w-full max-w-7xl mx-auto px-4" aria-labelledby="about-heading">
    <p class="section-overline about-overline"><Badge variant="accent">Обо мне</Badge></p>

    <div class="about-intro">
      <h2 id="about-heading" class="about-title">
        <span class="about-swap">
          <span class="about-swap-face about-swap-front">
            <ShinyText
              text="Мастерская DevSecOps"
              color={themeStore.isDark ? "#ffffff" : "#18181b"}
              shineColor="#f43f5e"
              speed={2.4}
              delay={4}
              shineWidth={42}
              softness={0.75}
              class="about-shiny"
            />
          </span>
          <span class="about-swap-face about-swap-back" aria-hidden="true">
            <ShinyText
              text="opensophy — открытая философия DevSecOps культуры."
              color={themeStore.isDark ? "#ffffff" : "#18181b"}
              shineColor="#f43f5e"
              speed={2.4}
              delay={4.8}
              shineWidth={42}
              softness={0.8}
              class="about-tagline"
            />
          </span>
        </span>
      </h2>
    </div>

    <div class="about-grid">
      {#each focusAreas as area (area.title)}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="about-card-host"
          onmouseenter={() => (hoveredCard = area.title)}
          onmouseleave={() => {
            if (hoveredCard === area.title) hoveredCard = null;
          }}
        >
          <CardProject
            className="about-card"
            colors={["#f43f5e", "#fb7185", "#fda4af"]}
            glowColor="350 85 60"
            glowRadius={26}
            glowIntensity={0.85}
            borderRadius={18}
            edgeSensitivity={18}
            coneSpread={30}
            fillOpacity={0.45}
          >
            <div class="about-card-inner">
              <div class="about-card-art" aria-hidden="true">
                <AsciiShape
                  shape={area.shape}
                  colors={themeStore.isDark ? shapeColorsDark : shapeColorsLight}
                  paused={true}
                  spin={0}
                  hoverLight={false}
                  draggable={false}
                  clickStorm={false}
                  glyphSize={6}
                  spacing={1.05}
                  size={area.size ?? 1.32}
                  tilt={-22}
                  glow={0}
                  rightShade={area.rightShade ?? 0}
                />
              </div>
              <h3 class="about-card-title">{area.title}</h3>
              <p class="about-card-text">{area.description}</p>
            </div>
          </CardProject>
          {#if hoveredCard === area.title}
            <div class="about-flame-layer" aria-hidden="true">
              <FlameWrap
                class="about-flame"
                color={flameColor}
                radius={18}
                height={72}
                spread={9}
                intensity={0.65}
                sparks={1.1}
                smoke={0.7}
                scorch={0}
              >
                <div class="about-flame-box"></div>
              </FlameWrap>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </section>

</main>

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

  .hero-arc {
    position: absolute;
    left: 50%;
    top: calc(100% - 8rem);
    width: 165%;
    height: 42rem;
    transform: translateX(-50%);
    pointer-events: none;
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

  /* ─── About ────────────────────────────────────────────────── */
  .about-section {
    position: relative;
    padding-bottom: 7rem;
    scroll-margin-top: 5.5rem;
  }
  .about-intro {
    display: flex;
    justify-content: center;
    margin-bottom: 3rem;
    text-align: center;
  }
  .about-title { margin: 0; }
  .about-swap {
    position: relative;
    display: grid;
    place-items: center;
    padding: 0.16em 0.08em;
    overflow: hidden;
    cursor: default;
  }
  .about-swap-face {
    grid-area: 1 / 1;
    display: block;
    transition:
      transform 0.55s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.35s ease;
  }
  .about-swap-back {
    transform: translateY(115%);
    opacity: 0;
    pointer-events: none;
  }
  .about-swap:hover .about-swap-front,
  .about-swap:focus-within .about-swap-front {
    transform: translateY(-115%);
    opacity: 0;
  }
  .about-swap:hover .about-swap-back,
  .about-swap:focus-within .about-swap-back {
    transform: translateY(0);
    opacity: 1;
  }
  .about-section :global(.about-shiny),
  .about-section :global(.about-tagline) {
    font-size: clamp(1.9rem, 3.1vw, 2.75rem);
    line-height: 1.06;
    font-weight: 650;
    letter-spacing: -0.03em;
  }
  .about-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }
  .about-card-host {
    position: relative;
    height: 100%;
  }
  .about-section :global(.about-card) {
    height: 100%;
  }
  .about-flame-layer {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    animation: about-flame-in 0.3s ease-out both;
  }
  .about-flame-layer :global(.about-flame) {
    width: 100%;
    height: 100%;
  }
  .about-flame-box {
    width: 100%;
    height: 100%;
    border-radius: 18px;
  }
  @keyframes about-flame-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .about-card-inner {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 1.5rem 1.5rem 1.75rem;
  }
  .about-card-art {
    position: relative;
    height: 250px;
    margin: -0.25rem -0.25rem 1rem;
    overflow: hidden;
    border-radius: 12px;
    background: transparent;
  }
  .about-card-title {
    margin: 0 0 0.65rem;
    color: var(--foreground);
    font-size: 1.4rem;
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: -0.025em;
  }
  .about-card-text {
    margin: 0;
    color: var(--foreground-muted);
    font-size: 1rem;
    line-height: 1.65;
  }
  @media (max-width: 900px) {
    .about-grid { grid-template-columns: 1fr; }
    .about-card-art { height: 230px; }
  }
  @media (hover: none) {
    .about-swap {
      gap: 0.5rem;
      padding: 0;
      overflow: visible;
    }
    .about-swap-face {
      grid-area: auto;
      transform: none;
      opacity: 1;
    }
    .about-swap-back { pointer-events: auto; }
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