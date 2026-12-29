<script lang="ts">
  import { DRAGON_PATH, DRAGON_TRANSFORM } from "./dragon-path";

  const { kind }: { kind: "ngfw" | "ui" | "agents" | "docs" | "knowledge" } =
    $props();
  const id = $props.id();
  const cursor = [
    "1100000",
    "1110000",
    "1111000",
    "1111100",
    "1111110",
    "1011000",
    "0001100",
  ];
  const satellites = [
    [0, -75],
    [-70, -34],
    [70, -34],
    [-70, 34],
    [70, 34],
    [0, 75],
  ];
</script>

<div aria-hidden="true">
  <svg
    viewBox="0 0 260 260"
    stroke="currentColor"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    {#if kind === "ngfw"}
      <defs>
        <path
          {id}
          d="M0 -93 Q36 -70 79 -71 V-6 Q79 57 0 98 Q-79 57 -79 -6 V-71 Q-36 -70 0 -93Z"
        />
      </defs>
      <g transform="translate(137 133) matrix(.86 -.29 0 .94 0 0)">
        {#each [18, 12, 6, 0] as depth (depth)}
          <use
            href={"#" + id}
            transform="translate({-depth} {-depth * 0.62})"
            class="solid"
          />
        {/each}
        <use href={"#" + id} transform="scale(.89)" opacity=".42" />
        <g class="dragon">
          <g transform="translate(-65 -59) scale(.065)">
            <path transform={DRAGON_TRANSFORM} d={DRAGON_PATH} class="lit" />
          </g>
        </g>
        <use
          href={"#" + id}
          class="trace"
          stroke="var(--accent)"
          stroke-width="2.4"
          stroke-dasharray="82 440"
        />
      </g>
    {:else if kind === "ui"}
      <defs>
        <rect
          {id}
          x="-62"
          y="-62"
          width="124"
          height="124"
          rx="9"
          transform="matrix(.78 .41 -.78 .41 0 0)"
        />
      </defs>
      <g transform="translate(130 109)">
        {#each [48, 42, 36] as offset (offset)}
          <use class="solid" href={"#" + id} y={offset} />
        {/each}
        <use
          href={"#" + id}
          y="36"
          transform="translate(0 3.6) scale(.90)"
          opacity=".32"
        />
        <path
          opacity=".6"
          stroke-dasharray="2 4"
          d="M-89 0v36M89 0v36M0 47v36"
        />
        <g class="tile">
          {#each [11, 7, 3, 0] as offset (offset)}
            <use class="solid" href={"#" + id} y={offset} />
          {/each}
          <g transform="matrix(.78 .41 -.78 .41 0 0)">
            {#each cursor as row, y (y)}
              {#each Array.from(row) as pixel, x (x)}
                <circle
                  cx={(x - 3) * 15}
                  cy={(y - 3) * 15}
                  r="5.6"
                  class:lit={pixel === "1"}
                  class:dim={pixel === "0"}
                />
              {/each}
            {/each}
          </g>
        </g>
      </g>
    {:else if kind === "agents"}
      <defs>
        <g {id}>
          <path class="solid" d="M0 -22L21 -11V11L0 22L-21 11V-11Z" />
          <path d="M-21 -11L0 0L21 -11M0 0V22" />
          <path d="M-16 -4L-5 2M-16 0L-5 6M-16 4L-5 10" opacity=".45" />
          <circle cx="10" cy="5" r="2.4" class="lit" />
        </g>
      </defs>
      <g transform="translate(130 130)">
        <path
          opacity=".34"
          stroke-dasharray="3 4"
          d="M0 -75L70 -34V34L0 75L-70 34V-34Z"
        />
        {#each satellites as [x, y], i (i)}
          <path d="M0 0L{x} {y}" opacity=".55" />
          <path
            d="M0 0L{x} {y}"
            pathLength="80"
            stroke="var(--accent)"
            stroke-width="3"
            stroke-dasharray="7 73"
            stroke-dashoffset="-44"
            class="signal"
            style:animation-delay={`${-i * 0.23}s`}
          />
          <use href={"#" + id} transform="translate({x} {y})" />
        {/each}
        <g class="core">
          <path d="M0 -35L32 -18V18L0 35L-32 18V-18Z" fill="var(--paper)" />
          {#each [-17, -9, -1, 7, 15] as y (y)}
            <path d="M-32 {y}l32 17 32 -17" />
          {/each}
          <path d="M0 0V35M-20 -17L0 -28L20 -17L0 -6Z" />
          <path class="lit" d="M-11 -17L0 -23L11 -17L0 -11Z" />
        </g>
      </g>
    {:else if kind === "docs"}
      <g transform="translate(130 137) scale(1 .93)">
        {#each [-1, 1] as side (side)}
          <g transform="scale({side} 1)">
            <path class="solid" d="M0 -19L97 -62V34L0 84Z" />
            {#each [12, 8, 4, 0] as y (y)}
              <path
                transform="translate(0 {y})"
                class="solid"
                d="M0 -22 Q24 -60 89 -68V22 Q28 31 0 68Z"
              />
            {/each}
            <g class="page">
              <path class="solid" d="M0 -22 Q22 -67 77 -85V5Q22 23 0 68Z" />
              {#each [0, 1, 2, 3, 4, 5, 6] as line (line)}
                <path
                  transform="translate(0 {line * 9})"
                  d="M14 -23Q32 -48 65 -61"
                  opacity={line === 0 ? 1 : 0.5}
                />
              {/each}
            </g>
          </g>
        {/each}
        <path class="lit" d="M-27 -54Q-20 -48 -11 -37V57L-19 41L-27 43Z" />
        <path class="lit" d="M26 -53Q37 -65 48 -70V7L37 4L26 21Z" />
      </g>
    {:else}
      <g transform="translate(130 130) rotate(-25)">
        <ellipse rx="108" ry="31" opacity=".45" stroke-dasharray="3 4" />
        <g transform="rotate(54)">
          <circle r="73" class="solid" />
          {#each [19, 39, 57, 69] as radius (radius)}
            <ellipse rx={radius} ry="73" opacity=".72" />
          {/each}
          {#each [-60, -42, -21, 0, 21, 42, 60] as y (y)}
            {@const r = Math.sqrt(73 ** 2 - y ** 2)}
            <path d="M{-r} {y}q{r} {r * 0.38} {2 * r} 0" opacity=".75" />
          {/each}
        </g>
        <path
          d="M-108 0a108 31 0 1 0 216 0"
          stroke="var(--accent)"
          stroke-width="2"
        />
        <circle class="lit orbit" r="6" cx="47" cy="28" />
        <path
          class="lit"
          d="M-43 -91Q-41 -76 -28 -75Q-41 -74 -43 -59Q-45 -74 -58 -75Q-45 -76 -43 -91Z"
        />
      </g>
    {/if}
  </svg>
</div>

<style>
  div {
    --paper: var(--background);
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    background: var(--paper);
    border: 1px solid var(--border);
    border-radius: 14px;
    color: var(--foreground);
    overflow: hidden;
  }
  svg {
    width: 100%;
    pointer-events: none;
    stroke-width: 1.15;
  }
  .solid {
    fill: var(--paper);
  }
  .lit {
    fill: var(--accent);
    stroke: none;
  }
  .dim {
    fill: currentColor;
    opacity: 0.22;
    stroke: none;
  }
  .core {
    stroke: var(--accent);
    stroke-width: 1.5;
  }
  .dragon,
  .core,
  .orbit {
    filter: drop-shadow(
      0 0 5px color-mix(in srgb, var(--accent) 35%, transparent)
    );
  }
  @media (prefers-reduced-motion: no-preference) {
    .tile,
    .page,
    .dragon,
    .orbit {
      transition: transform 0.5s ease;
    }
    :global(li:is(:hover, :focus-within)) .tile {
      transform: translateY(-13px);
    }
    :global(li:is(:hover, :focus-within)) .page {
      transform: skewY(-7deg);
    }
    :global(li:is(:hover, :focus-within)) .dragon {
      transform: scale(1.09);
    }
    :global(li:is(:hover, :focus-within)) .orbit {
      transform: translate(-94px, 0);
    }
    :global(li:is(:hover, :focus-within)) .trace {
      animation: scan 2s linear infinite;
    }
    :global(li:is(:hover, :focus-within)) .signal {
      animation: pulse 1.6s linear infinite;
    }
  }
  @keyframes pulse {
    to {
      stroke-dashoffset: -124;
    }
  }
  @keyframes scan {
    to {
      stroke-dashoffset: -522;
    }
  }
</style>
