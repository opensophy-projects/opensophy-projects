<script lang="ts">
  import GlowHorizon from "$lib/components/ui-registry/glowhorizon.svelte";
  import { flagshipProducts } from "$lib/config/products";
  import { iconButtonClass } from "$lib/components/ui-registry/icon-button";
  import SolarIcon from "@iconify/svelte/dist/OfflineIcon.svelte";
  import leftIcon from "@iconify-icons/solar/alt-arrow-left-bold-duotone";
  import rightIcon from "@iconify-icons/solar/alt-arrow-right-bold-duotone";
  import Badge from "$lib/components/ui-registry/Badge.svelte";
  import ProductArt from "./ProductArt.svelte";

  const products = [
    {
      id: "ngfw",
      name: flagshipProducts.nginxions.name,
      href: flagshipProducts.nginxions.href,
      text: "Платформа для защиты приложений и периметра. Объединяет обратный прокси, WAF на машинном обучении и PKI.",
    },
    {
      id: "ui",
      name: "Opensophy UI",
      href: "/components/overview",
      text: "Открытая библиотека компонентов Svelte с документацией, живыми примерами и исходным кодом.",
    },
    {
      id: "agents",
      name: "Opensophy Agents",
      href: null,
      text: "Локальный ИИ-агент для задач DevOps, а также модели и данные для WAF и NGFW.",
    },
    {
      id: "docs",
      name: "Opensophy Docs",
      href: "/docs/opensophy-docs",
      text: "Документация как код. Храните материалы в Git и собирайте из них базу знаний с поиском и навигацией.",
    },
    {
      id: "knowledge",
      name: "Opensophy Knowledge",
      href: "/article/general",
      text: "Статьи, практические руководства и разборы инженерных задач по Linux, Docker и DevSecOps.",
    },
  ] as const;

  let track: HTMLUListElement;
  let position = $state(0);
  function step() {
    return (
      track.children[1].getBoundingClientRect().left -
      track.children[0].getBoundingClientRect().left
    );
  }
  function move(direction: number) {
    const end = track.scrollWidth - track.clientWidth;
    const left = track.scrollLeft;
    const stride = step();
    const next = Math.round(left / stride) + direction;
    track.scrollTo({
      left:
        direction > 0 && left >= end - 1
          ? 0
          : direction < 0 && left <= 1
            ? end
            : next * stride,
    });
  }
</script>

<section
  id="products"
  aria-labelledby="products-title"
>
  <div class="horizon"><GlowHorizon variant="bottom" opacity={0.62} /></div>
  <div class="section-badge">
    <Badge variant="accent" class="uppercase tracking-[0.14em]">Что я делаю</Badge>
  </div>
  <header>
    <div>

      <h2 id="products-title">Продукты Opensophy</h2>
      <p>
        Инструменты для защиты инфраструктуры, разработки интерфейсов и работы с
        документацией.
      </p>
    </div>
    <div class="controls">
      {#each [-1, 1] as direction (direction)}
        <button
          type="button"
          class={iconButtonClass}
          aria-controls="product-list"
          aria-label={direction === 1
            ? "Следующий продукт"
            : "Предыдущий продукт"}
          onclick={() => move(direction)}
        >
          <SolarIcon icon={direction === 1 ? rightIcon : leftIcon} width={16} />
        </button>
      {/each}
    </div>
  </header>
  <ul
    id="product-list"
    style:--total={products.length}
    bind:this={track}
    onscroll={() => (position = Math.round(track.scrollLeft / step()))}
  >
    {#each products as product (product.id)}
      <li>
        <ProductArt kind={product.id} />
        <h3>
          {#if product.href}
            <a href={product.href}>{product.name}</a>
          {:else}
            {product.name}
          {/if}
        </h3>
        <p>{product.text}</p>
      </li>
    {/each}
  </ul>
  <span class="sr-only" aria-live="polite">{products[position]?.name}</span>
</section>

<style>
  section {
    position: relative;
    isolation: isolate;
    --ink: #171717;
    width: 100%;
    padding-block: clamp(2rem, 5vw, 4.5rem);
    padding-inline: max(1.5rem, 6vw, (100% - 78rem) / 2);
    margin-bottom: 6rem;
    background: var(--background);
    scroll-margin-top: 5rem;
    color: var(--ink);
  }
  :global(html.dark) section {
    --ink: #ffffff;
  }
  .horizon {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    /* GlowHorizon places its transparent centre at the selected edge. */
    transform: scaleY(-1);
  }
  .section-badge {
    display: flex;
    justify-content: center;
    margin-bottom: 1rem;
  }
  header,
  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2.5rem;
  }
  header {
    align-items: flex-end;
    margin-bottom: 2.5rem;
  }
  h2 {
    font-size: clamp(2rem, 3.5vw, 2.65rem);
    line-height: 1.1;
    font-weight: 650;
    letter-spacing: -0.052em;
  }
  p {
    color: var(--ink);
    line-height: 1.4;
    letter-spacing: -0.016em;
  }
  header p {
    margin-top: 0.85rem;
    max-width: 32rem;
    text-wrap: balance;
  }
  .controls {
    padding-bottom: 1rem;
    gap: 0.25rem;
  }
  ul {
    --gap: 26px;
    --edge: 10px;
    margin: calc(-1 * var(--edge));
    padding: var(--edge);
    scroll-padding-inline: var(--edge);
    --count: 4;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: calc((100% + var(--gap)) / var(--count) - var(--gap));
    gap: var(--gap);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  :global(html:not(.dark)) .controls {
    --color-foreground-muted: var(--foreground);
  }
  @media (max-width: 767px) {
    .controls {
      --color-foreground-muted: var(--foreground);
    }
  }
  ul::-webkit-scrollbar {
    display: none;
  }
  li {
    position: relative;
    display: flex;
    flex-direction: column;
    scroll-snap-align: start;
    min-width: 0;
  }
  h3 {
    margin: 0.85rem 0 0.45rem;
    font-size: 1.075rem;
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.3;
  }
  li p {
    font-size: 0.96rem;
    text-wrap: pretty;
  }
  a::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
  }
  a:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  li:focus-within {
    outline: 2px solid var(--ink);
    outline-offset: 3px;
    border-radius: 12px;
  }
  @media (prefers-reduced-motion: no-preference) {
    ul {
      scroll-behavior: smooth;
    }
  }
  @media (min-width: 1280px) {
    ul {
      --count: var(--total);
    }
    .controls {
      display: none;
    }
  }
  @media (max-width: 1000px) {
    ul {
      --count: 3;
      --gap: 22px;
    }
  }
  @media (max-width: 780px) {
    ul {
      --count: 2;
      --gap: 18px;
    }
    header {
      margin-bottom: 2rem;
      gap: 1rem;
    }
  }
  @media (max-width: 550px) {
    header {
      flex-direction: column;
      align-items: flex-start;
    }
    .controls {
      padding: 0;
    }
    section {
      padding-inline: 1.5rem;
      margin-bottom: 4rem;
    }
    ul {
      padding-right: calc(100% - min(90%, 21rem) + var(--edge));
      grid-auto-columns: 100%;
    }
  }
</style>
