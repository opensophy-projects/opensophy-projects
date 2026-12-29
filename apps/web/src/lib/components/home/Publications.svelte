<script lang="ts">
  import SolarIcon from "@iconify/svelte/dist/OfflineIcon.svelte";
  import left from "@iconify-icons/solar/arrow-left-bold-duotone";
  import right from "@iconify-icons/solar/arrow-right-bold-duotone";
  import { iconButtonClass } from "$lib/components/ui-registry/icon-button";
  import Badge from "$lib/components/ui-registry/Badge.svelte";
  import PublicationCover from "./PublicationCover.svelte";
  import type { PageData } from "../../../routes/$types";

  let { articles }: { articles: PageData["articles"] } = $props();
  let track = $state<HTMLUListElement>();
  let hovered = $state<string>();
  let active = $state(0);

  function stride(track: HTMLUListElement) {
    return (
      track.children[1].getBoundingClientRect().left -
      track.children[0].getBoundingClientRect().left
    );
  }
  function show(index: number) {
    const target = (index + articles.length) % articles.length;
    track?.scrollTo({ left: target * stride(track) });
  }
  function sync() {
    if (track && articles.length > 1)
      active = Math.max(
        0,
        Math.min(
          articles.length - 1,
          Math.round(track.scrollLeft / stride(track)),
        ),
      );
  }
</script>

{#if articles.length}
  <section
    id="publications"
    aria-labelledby="publication-title"
    aria-roledescription="Карусель"
  >
    <header>
      <Badge variant="accent" class="uppercase tracking-[0.14em]"
        >База знаний</Badge
      >
      <h2 id="publication-title">Последние публикации</h2>
      <a class="all" href="/article/general"
        >Все статьи <SolarIcon icon={right} width={18} /></a
      >
      {#if articles.length > 1}
        <div class="controls">
          <div class="inset-shadow bg-background-inset rounded-sm dots">
            {#each articles as item, i (item.href)}
              <button
                type="button"
                class:current={active === i}
                aria-current={active === i ? "true" : undefined}
                aria-label={item.title}
                onclick={() => show(i)}
              ></button>
            {/each}
          </div>
          <button
            type="button"
            class={iconButtonClass}
            aria-label="Предыдущая публикация"
            onclick={() => show(active - 1)}
            ><SolarIcon icon={left} width={18} /></button
          >
          <button
            type="button"
            class={iconButtonClass}
            aria-label="Следующая публикация"
            onclick={() => show(active + 1)}
            ><SolarIcon icon={right} width={18} /></button
          >
        </div>
      {/if}
    </header>
    <ul bind:this={track} onscroll={sync}>
      {#each articles as item (item.href)}
        <li>
          <a
            class="post"
            href={item.href}
            onpointerenter={(event) => {
              if (
                item.cover.symbol &&
                event.pointerType === "mouse" &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                hovered = item.href;
            }}
            onpointerleave={() => (hovered = undefined)}
          >
            <PublicationCover
              active={hovered === item.href}
              title={item.coverTitle}
              image={item.image}
              {...item.cover}
            />
            <div class="caption">
              <h3>{item.title}</h3>
              <span
                class="inset-shadow bg-background-inset rounded-sm px-4 py-2 text-sm font-medium"
                >Читать</span
              >
            </div>
          </a>
        </li>
      {/each}
    </ul>
    <span class="sr-only" aria-live="polite">{articles[active]?.title}</span>
  </section>
{/if}

<style>
  section {
    --side: max(1.5rem, 6vw, (100% - 68rem)/2);
    --width: min(60vw, 47rem);
    width: 100%;
    padding-bottom: clamp(4rem, 8vw, 8rem);
    color: var(--foreground);
    scroll-margin-top: 6rem;
  }
  header {
    margin-inline: var(--side);
  }
  h2 {
    margin-block: 1rem;
    font-size: clamp(2rem, 3.5vw, 2.65rem);
    letter-spacing: -0.052em;
    line-height: 1.1;
    font-weight: 650;
  }
  .all {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.95rem;
  }
  .all:hover {
    color: var(--accent);
  }
  .controls,
  .dots {
    display: flex;
    align-items: center;
  }
  .controls {
    gap: 0.25rem;
    margin-top: 1.75rem;
  }
  .dots {
    padding-inline: 0.45rem;
    margin-right: 0.65rem;
  }
  .dots button {
    display: grid;
    place-items: center;
    height: 2.25rem;
    width: 1.25rem;
    cursor: pointer;
  }
  .dots button::after {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 20px;
    background: var(--foreground-muted);
    opacity: 0.48;
  }
  .dots button:hover::after {
    opacity: 1;
  }
  .dots .current {
    width: 2.25rem;
  }
  .dots .current::after {
    width: 1.75rem;
    opacity: 1;
    background: var(--foreground);
  }
  ul {
    display: flex;
    gap: clamp(1rem, 2.5vw, 2.5rem);
    margin-top: 2rem;
    padding-inline: calc((100% - var(--width)) / 2);
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
  }
  ul::-webkit-scrollbar {
    display: none;
  }
  li {
    position: relative;
    flex: 0 0 var(--width);
    min-width: 0;
    scroll-snap-align: center;
  }
  .caption {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.5rem;
    padding-block: 1.5rem 0.5rem;
  }
  h3 {
    font-size: clamp(1.25rem, 2vw, 1.75rem);
    letter-spacing: -0.035em;
    font-weight: 550;
    line-height: 1.2;
    text-wrap: pretty;
  }
  .post {
    display: block;
  }
  .post:hover h3 {
    color: var(--accent);
  }
  li:focus-within {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
    border-radius: 1rem;
  }
  @media (prefers-reduced-motion: no-preference) {
    ul {
      scroll-behavior: smooth;
    }
  }
  @media (max-width: 850px) {
    section {
      --width: 78vw;
    }
  }
  @media (max-width: 600px) {
    section {
      --width: calc(100vw - 3rem);
    }
    .caption {
      flex-direction: column;
      gap: 1rem;
      padding-top: 1rem;
    }
  }
</style>
