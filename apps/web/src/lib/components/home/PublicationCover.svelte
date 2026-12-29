<script lang="ts">
  import FlameWrap from "../ui-registry/FlameWrap.svelte";
  import { brandingConfig } from "$lib/config/branding";

  let {
    title,
    motif,
    angle,
    active = false,
    symbol,
    image,
  }: {
    active?: boolean;
    symbol?: string;
    image?: string;
    title: string;
    motif: number;
    angle: number;
  } = $props();
  const pattern = $derived(motif % 10);
</script>

<div class="cover" aria-hidden="true">
  {#if image}
    <img class="photo" src={image} alt="" loading="lazy" />
  {:else}
    <div class="art" data-motif={pattern} style:--angle={`${angle}deg`}>
      {#if [0, 3, 7, 8].includes(pattern)}
        {#each [0, 1, 2, 3, 4, 5, 6] as i (i)}
          <i style:--i={i}></i>
        {/each}
      {:else}
        <i></i><i></i><i></i>
      {/if}
    </div>
    {#if symbol}
      <div class="security" style:--angle={`${angle}deg`}>
        <div class="emblem" style:--symbol={`url("${symbol}")`}></div>
      </div>
    {/if}
  {/if}
  <div class="label">
    <span>{title}</span>
    {#if active && symbol && !image}
      <div class="flame">
        <FlameWrap
          class="label-fire"
          height={36}
          spread={4}
          radius={5}
          scorch={0}
          smoke={0.25}
        />
      </div>
    {/if}
  </div>
  <img
    class="logo"
    src={brandingConfig.logo}
    width="36"
    height="36"
    alt=""
    loading="lazy"
  />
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
  .photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .security {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      ellipse at 63% 55%,
      #120208ed 4%,
      #18030aa6 35%,
      transparent 76%
    );
  }
  .emblem {
    position: absolute;
    top: 2%;
    left: 38%;
    width: 46%;
    aspect-ratio: 1;
    transform: perspective(95cqw) rotateY(-27deg)
      rotateZ(calc(-14deg + var(--angle)));
    filter: drop-shadow(-2cqw 2cqw 3cqw #110004a1);
  }
  .emblem::before,
  .emblem::after {
    content: "";
    position: absolute;
    inset: 0;
    mask: var(--symbol) center/contain no-repeat;
    background: linear-gradient(
      125deg,
      #fff 8%,
      var(--red) 23%,
      #480818 47%,
      var(--red) 72%,
      white
    );
    transform: translate(-2cqw, 0.8cqw);
  }
  .emblem::after {
    transform: none;
    background: linear-gradient(
      150deg,
      white 16%,
      var(--pink) 28%,
      var(--red) 48%,
      var(--wine) 73%,
      white 89%
    );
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
  .cover:has(.art)::after {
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
  /* Жемчужины. */
  [data-motif="6"] {
    background: linear-gradient(
      30deg,
      var(--black) 16%,
      var(--wine) 42%,
      var(--red) 71%,
      white
    );
  }
  [data-motif="6"] i {
    width: 43%;
    aspect-ratio: 1;
    left: 34%;
    top: 4%;
    border-radius: 50%;
    background:
      radial-gradient(ellipse at 68% 14%, #fffe, transparent 19%),
      radial-gradient(
        at 66% 20%,
        var(--pink),
        var(--red) 26%,
        var(--wine) 48%,
        black 69%,
        var(--red) 81%,
        white
      );
    box-shadow:
      inset 0 0 1.4cqw #fff9,
      -3cqw 6cqw 8cqw #0009;
  }
  [data-motif="6"] i:nth-child(2) {
    width: 21%;
    top: 42%;
    left: 18%;
  }
  [data-motif="6"] i:last-child {
    width: 14%;
    top: 14%;
    left: 75%;
  }
  /* Веер. */
  [data-motif="7"] {
    background: linear-gradient(
      130deg,
      var(--pink),
      var(--red),
      var(--wine) 64%,
      black
    );
  }
  [data-motif="7"] i {
    width: 95%;
    height: 68%;
    left: 46%;
    top: 46%;
    transform-origin: 0 100%;
    transform: rotate(calc(-131deg + var(--i) * 25deg));
    border-radius: 0 50% 0 0;
    background: linear-gradient(
      160deg,
      white 1%,
      var(--red) 29%,
      var(--wine) 57%,
      black 82%
    );
    box-shadow:
      0 -1cqw 3cqw #0004,
      inset 0 0.25cqw 0.35cqw #fff9;
  }
  /* Квадратный тоннель. */
  [data-motif="8"] {
    background: var(--black);
  }
  [data-motif="8"] i {
    width: calc(88% - var(--i) * 12%);
    aspect-ratio: 1;
    left: 59%;
    top: 48%;
    transform: translate(-50%, -50%) rotate(calc(24deg - var(--i) * 13deg));
    border-radius: 14%;
    background: linear-gradient(
      146deg,
      var(--red),
      var(--wine) 24%,
      var(--black) 54%,
      var(--wine) 76%,
      var(--red) 93%,
      white
    );
    box-shadow:
      inset 0.25cqw -0.15cqw 0.4cqw #fffa,
      -1cqw 1cqw 5cqw #000b;
  }
  /* Горный хребет. */
  [data-motif="9"] {
    background: radial-gradient(
      ellipse at 40% 72%,
      white 14%,
      var(--pink) 28%,
      var(--red) 45%,
      var(--wine) 70%,
      black
    );
  }
  [data-motif="9"] i {
    width: 105%;
    height: 145%;
    left: -22%;
    top: 23%;
    clip-path: polygon(0 58%, 65% 0, 100% 100%, 0 100%);
    background: linear-gradient(
      123deg,
      white 22%,
      var(--red) 43%,
      var(--black) 63%
    );
  }
  [data-motif="9"] i:nth-child(2) {
    left: 12%;
    top: 16%;
    background: linear-gradient(
      138deg,
      white 21%,
      var(--pink) 27%,
      var(--wine) 41%,
      black 51%
    );
  }
  [data-motif="9"] i:last-child {
    left: -5%;
    top: 53%;
    transform: scaleX(-1);
    background: linear-gradient(135deg, var(--red), var(--wine) 24%, black 49%);
  }
  .label,
  .logo {
    position: absolute;
    z-index: 1;
    bottom: 10%;
  }
  .label {
    left: 5%;
    max-width: 76%;
  }
  .flame {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .flame :global(.label-fire) {
    height: 100%;
  }
  span {
    display: block;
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
  .logo {
    right: 5%;
    width: 8%;
    height: auto;
    filter: brightness(0) invert(1) drop-shadow(0 1px 3px #0003);
  }
</style>
