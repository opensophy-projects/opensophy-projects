<script lang="ts">
  import { brandingConfig } from "$lib/config/branding";

  let { title, motif, angle }: { title: string; motif: number; angle: number } =
    $props();
</script>

<div class="cover" aria-hidden="true">
  <div class="art" data-motif={motif} style:--angle={`${angle}deg`}>
    {#if motif === 0 || motif === 3}
      {#each [0, 1, 2, 3, 4, 5, 6] as i (i)}
        <i style:--i={i}></i>
      {/each}
    {:else}
      <i></i><i></i><i></i>
    {/if}
  </div>
  <span>{title}</span>
  <img src={brandingConfig.logo} width="36" height="36" alt="" loading="lazy" />
</div>

<style>
  .cover {
    --red: var(--accent);
    --black: #0b080a;
    --wine: color-mix(in srgb, var(--red) 32%, black);
    --pink: color-mix(in srgb, var(--red) 32%, white);
    position: relative;
    isolation: isolate;
    overflow: hidden;
    aspect-ratio: 2;
    border-radius: clamp(0.85rem, 1.5vw, 1.4rem);
    container-type: inline-size;
    background: var(--black);
  }
  .art {
    position: absolute;
    inset: -10%;
    transform: rotate(var(--angle));
    background: linear-gradient(
      145deg,
      var(--black) 12%,
      var(--wine) 38%,
      var(--red) 56%,
      var(--pink) 72%,
      white
    );
  }
  .cover::after {
    content: "";
    position: absolute;
    inset: 0;
    background: url("./cover-grain.svg");
    opacity: 0.55;
    mix-blend-mode: overlay;
    pointer-events: none;
  }
  i {
    position: absolute;
    display: block;
  }
  /* Пластины с полупрозрачными гранями. */
  [data-motif="0"] i {
    width: 34%;
    height: 118%;
    left: calc(-50% + var(--i) * 23%);
    top: calc(-45% + var(--i) * 13%);
    transform: skewY(-26deg);
    background: linear-gradient(
      168deg,
      white -20%,
      var(--pink) 3%,
      var(--red) 25%,
      var(--wine) 54%,
      var(--black) 87%
    );
    box-shadow:
      inset 1.4cqw 0 1.6cqw #fff4,
      inset 0 0.9cqw #fffa,
      -3cqw 2cqw 8cqw #0004;
  }
  /* Восход над складками. */
  [data-motif="1"] {
    background: linear-gradient(
      165deg,
      black 15%,
      var(--wine) 40%,
      var(--red) 58%,
      white 80%
    );
  }
  [data-motif="1"] i:first-child {
    width: 41%;
    aspect-ratio: 1;
    left: 45%;
    top: 19%;
    border-radius: 50%;
    background: radial-gradient(
      at 85% 20%,
      white,
      var(--red) 29%,
      var(--wine) 60%,
      black 82%
    );
    box-shadow: 0 -1cqw 8cqw var(--red);
  }
  [data-motif="1"] i:nth-child(2),
  [data-motif="1"] i:last-child {
    width: 155%;
    height: 100%;
    top: 52%;
    left: -24%;
    border-radius: 50%;
    background: linear-gradient(
      170deg,
      white,
      var(--pink) 16%,
      var(--red) 37%,
      black 65%
    );
    transform: rotate(-12deg);
  }
  [data-motif="1"] i:last-child {
    top: 72%;
    transform: rotate(12deg);
    background: linear-gradient(black, var(--red));
  }
  /* Мягкие волны. */
  [data-motif="2"] {
    background: radial-gradient(
      at 55% 0%,
      white,
      var(--pink) 23%,
      var(--red) 52%,
      black
    );
  }
  [data-motif="2"] i {
    width: 110%;
    height: 145%;
    border-radius: 30%;
    top: 38%;
    left: 15%;
    transform: rotate(22deg);
    background: linear-gradient(
      167deg,
      white 4%,
      var(--red) 19%,
      var(--wine) 39%,
      black 60%
    );
    box-shadow: 0 -1cqw 4cqw var(--pink);
    filter: blur(0.65cqw);
  }
  [data-motif="2"] i:nth-child(2) {
    left: -43%;
    top: 47%;
    transform: rotate(-13deg);
    background: linear-gradient(
      165deg,
      var(--black) 25%,
      var(--red) 59%,
      white
    );
  }
  [data-motif="2"] i:last-child {
    top: 75%;
    transform: rotate(-9deg);
  }
  /* Рёбра. */
  [data-motif="3"] {
    background: linear-gradient(145deg, white, var(--red) 48%, var(--wine));
  }
  [data-motif="3"] i {
    width: 72%;
    aspect-ratio: 1.55;
    border-radius: 50%;
    top: calc(-17% + var(--i) * 13%);
    left: calc(30% - var(--i) * 6%);
    transform: rotate(-23deg);
    background: linear-gradient(
      179deg,
      white -2%,
      var(--red) 5%,
      var(--wine) 12%,
      black 27%
    );
    box-shadow: 0 -1cqw 3cqw #0004;
  }
  /* Стеклянные ленты. */
  [data-motif="4"] i {
    inset: -60% 19% -60% 46%;
    transform: rotate(40deg);
    background: linear-gradient(
      90deg,
      white,
      var(--pink) 5%,
      transparent 55%,
      var(--red)
    );
    box-shadow: 1cqw 1cqw 5cqw #0005;
  }
  [data-motif="4"] i:nth-child(2) {
    transform: translateX(-96%) rotate(40deg);
  }
  [data-motif="4"] i:last-child {
    transform: translateX(96%) rotate(40deg);
  }
  /* Затмение. */
  [data-motif="5"] {
    background: radial-gradient(
      at 56% 65%,
      white,
      var(--red) 35%,
      var(--wine) 63%,
      black
    );
  }
  [data-motif="5"] i {
    width: 63%;
    aspect-ratio: 1;
    left: 25%;
    top: 16%;
    border-radius: 50%;
    background: linear-gradient(140deg, black 32%, var(--wine) 64%, var(--red));
    box-shadow: 0 -1cqw 3cqw white;
  }
  [data-motif="5"] i:nth-child(2) {
    left: 37%;
    top: 34%;
    width: 44%;
    box-shadow: 0 -1cqw 4cqw var(--red);
  }
  [data-motif="5"] i:last-child {
    left: 50%;
    top: 57%;
    width: 26%;
  }
  span,
  img {
    position: absolute;
    z-index: 1;
    bottom: 10%;
  }
  span {
    left: 5%;
    max-width: 76%;
    padding: 0.55em 0.85em;
    border-radius: 0.38em;
    background: #0b0b0b;
    color: white;
    font:
      500 clamp(0.68rem, 2.4cqw, 1rem)/1.25 ui-monospace,
      monospace;
    letter-spacing: 0.075em;
    text-transform: uppercase;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  img {
    right: 5%;
    width: 8%;
    height: auto;
    filter: brightness(0) invert(1) drop-shadow(0 1px 3px #0003);
  }
</style>
