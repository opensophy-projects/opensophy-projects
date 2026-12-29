<script lang="ts">
  const { kind }: { kind: "ngfw" | "ui" | "agents" | "docs" | "knowledge" } =
    $props();
  const id = $props.id();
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
          d="M0 94C-56 94 -91 43 -62 -18Q-61 7 -44 16C-59 -40 8 -49 -12 -101Q36 -83 33 -21Q51 -31 51 -56C104 23 72 94 0 94Z"
        />
      </defs>
      <g transform="translate(144 135) matrix(.94 -.24 0 .91 0 0)">
        {#each [30, 24, 18, 12, 6, 0] as depth (depth)}
          <use
            class="solid"
            href={"#" + id}
            transform="translate({-depth} {-depth * 0.62})"
          />
        {/each}
        <use
          href={"#" + id}
          transform="translate(0 6) scale(.83)"
          opacity=".42"
        />
        <g class="fire">
          <path
            class="lit"
            d="M0 73C-33 73 -48 42 -35 15Q-34 27 -23 33C-28 1 11 -3 1 -47Q29 -26 22 17Q32 13 36 -3C56 44 31 73 0 73Z"
          />
          <path
            fill="var(--paper)"
            stroke="none"
            d="M0 65C-25 55 5 31 4 16Q17 32 11 44L18 39Q23 58 0 65Z"
          />
        </g>
      </g>
    {:else if kind === "ui"}
      <defs>
        <path
          {id}
          d="M-74 -62H-50C-39 -62 -59 -90 -38 -90S-36 -62 -25 -62H0V-15C0 -2 -32 -27 -32 0S0 2 0 15V62H-74V15C-74 3 -44 26 -44 0S-74 -3 -74 -15Z"
        />
        <path
          id={id + "-join"}
          d="M0 -62H74V-15C74 -3 46 -26 46 0S74 3 74 15V62H50C39 62 59 90 38 90S36 62 25 62H0V15C0 2 -32 27 -32 0S0 -2 0 -15Z"
        />
      </defs>
      <g transform="translate(123 136) matrix(.92 -.4 0 .94 0 0)">
        {#each [16, 12, 8, 4, 0] as depth (depth)}
          <use
            class="solid"
            href={"#" + id}
            transform="translate({-depth} {-depth * 0.8})"
          />
        {/each}
        <g transform="translate(22 -7)" class="core">
          <g class="join">
            {#each [16, 12, 8, 4, 0] as depth (depth)}
              <use
                class="solid"
                href={"#" + id + "-join"}
                transform="translate({-depth} {-depth * 0.8})"
              />
            {/each}
            <use
              href={"#" + id + "-join"}
              fill="var(--accent)"
              fill-opacity=".19"
            />
            <path d="M16 -33H40M28 -45V-21" stroke-width="4" />
          </g>
        </g>
      </g>
    {:else if kind === "agents"}
      <g transform="translate(130 130)">
        <g class="swarm">
          {#each [0, 60, 120] as angle (angle)}
            <g transform="rotate({angle + 16})">
              {#each [0, 1, 2, 3] as i (i)}
                <ellipse
                  rx={102 - i * 4}
                  ry={31 + i * 3}
                  opacity={1 - i * 0.19}
                  transform="rotate({i * 4})"
                />
              {/each}
              {#each [-102, 102] as cx (cx)}
                <circle r="9" {cx} class="solid" />
                <circle r="5" {cx} class="lit" />
              {/each}
            </g>
          {/each}
        </g>
        <path
          class="lit core"
          d="M0 -26C3 -7 7 -3 26 0C7 3 3 7 0 26C-3 7 -7 3 -26 0C-7 -3 -3 -7 0 -26Z"
        />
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
    --paper: color-mix(in srgb, var(--accent) 4%, var(--background));
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    border-radius: 1.25rem;
    background: var(--paper);
    box-shadow:
      inset 0 2px 3px rgb(52 15 25 / 30%),
      inset 4px 7px 15px -3px rgb(52 15 25 / 29%),
      inset 0 0 0 1px rgb(52 15 25 / 12%),
      inset -3px -4px 7px rgb(255 255 255 / 90%);
    color: var(--foreground);
    overflow: hidden;
  }
  :global(.dark) div {
    box-shadow:
      inset 0 2px 3px rgb(0 0 0 / 45%),
      inset 4px 6px 14px -3px rgb(0 0 0 / 62%),
      inset -2px -3px 7px -2px rgb(255 255 255 / 15%),
      inset 0 -1px 1px rgb(255 255 255 / 18%);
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
  .core {
    stroke: var(--accent);
    stroke-width: 1.5;
  }

  .fire,
  .core,
  .orbit {
    filter: drop-shadow(
      0 0 5px color-mix(in srgb, var(--accent) 35%, transparent)
    );
  }
  @media (prefers-reduced-motion: no-preference) {
    .join,
    .page,
    .orbit {
      transition: transform 0.5s ease;
    }
    :global(li:is(:hover, :focus-within)) .join {
      transform: translate(-22px, 7px);
    }
    :global(li:is(:hover, :focus-within)) .page {
      transform: skewY(-7deg);
    }
    :global(li:is(:hover, :focus-within)) .swarm {
      animation: spin 12s linear infinite;
    }
    :global(li:is(:hover, :focus-within)) .orbit {
      transform: translate(-94px, 0);
    }
    :global(li:is(:hover, :focus-within)) .fire {
      transform-origin: 0 73px;
      animation: flicker 0.72s ease-in-out infinite alternate;
    }
  }
  @keyframes flicker {
    from {
      transform: scale(1.02, 0.96) skewX(2deg);
    }
    to {
      transform: scale(0.97, 1.06) skewX(-3deg);
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
