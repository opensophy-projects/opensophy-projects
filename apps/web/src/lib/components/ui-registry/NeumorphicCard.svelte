<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  type Variant = 'raised' | 'inset' | 'flat' | 'convex' | 'concave';
  type Theme = 'auto' | 'light' | 'dark';
  type Props = HTMLAttributes<HTMLDivElement> & {
    variant?: Variant;
    theme?: Theme;
    radius?: number;
    depth?: number;
    blur?: number;
    intensity?: number;
    angle?: number;
    padding?: number;
    background?: string;
    children?: Snippet;
  };

  let {
    variant = 'raised', theme = 'auto', radius = 24,
    depth = 10, blur = 22, intensity = 0.22, angle = 45,
    padding = 24, background, children, class: className = '',
    style = '', ...rest
  }: Props = $props();

  const clamp = (n: number, min: number, max: number) =>
    Math.min(max, Math.max(min, n));
  let distance = $derived(Math.max(0, depth));
  let x = $derived(Math.cos(angle * Math.PI / 180) * distance);
  let y = $derived(Math.sin(angle * Math.PI / 180) * distance);
  let opacity = $derived(clamp(intensity, 0, 1) * 100);
</script>

<div
  {...rest}
  class="neo-card {className}"
  data-theme={theme}
  data-variant={variant}
  style:--neo-bg-override={background}
  style:--neo-radius={`${Math.max(0, radius)}px`}
  style:--neo-padding={`${Math.max(0, padding)}px`}
  style:--neo-x={`${x}px`}
  style:--neo-y={`${y}px`}
  style:--neo-nx={`${-x}px`}
  style:--neo-ny={`${-y}px`}
  style:--neo-blur={`${Math.max(0, blur)}px`}
  style:--neo-strength={`${opacity}%`}
  style:--neo-angle={`${angle + 45}deg`}
  {style}
>
  {@render children?.()}
</div>

<style>
  .neo-card {
    --neo-base: #e9eaee;
    --neo-shadow-color: #444e70;
    --neo-light-color: #ffffff;
    --neo-text: #303440;
    --neo-highlight-strength: calc(var(--neo-strength) * 2.8);
    --neo-shadow-strength: var(--neo-strength);
    --neo-bg: var(--neo-bg-override, var(--neo-base));
    --neo-shadow: color-mix(in srgb, var(--neo-shadow-color) clamp(0%, var(--neo-shadow-strength), 100%), transparent);
    --neo-light: color-mix(in srgb, var(--neo-light-color) clamp(0%, var(--neo-highlight-strength), 100%), transparent);
    --neo-raised: var(--neo-x) var(--neo-y) var(--neo-blur) var(--neo-shadow), var(--neo-nx) var(--neo-ny) var(--neo-blur) var(--neo-light);
    --neo-inset: inset var(--neo-x) var(--neo-y) var(--neo-blur) var(--neo-shadow), inset var(--neo-nx) var(--neo-ny) var(--neo-blur) var(--neo-light);
    box-sizing: border-box;
    min-width: 0;
    background: var(--neo-bg);
    color: var(--neo-text);
    border-radius: var(--neo-radius);
    padding: var(--neo-padding);
    box-shadow: var(--neo-raised);
    transition: box-shadow 220ms ease, border-radius 220ms ease, background 220ms ease, color 220ms ease;
  }
  .neo-card[data-variant='flat'] { box-shadow: none; }
  .neo-card[data-variant='inset'] { box-shadow: var(--neo-inset); }
  .neo-card[data-variant='convex'] {
    background: linear-gradient(var(--neo-angle), color-mix(in srgb, var(--neo-bg) 92%, var(--neo-light-color)), color-mix(in srgb, var(--neo-bg) 96%, var(--neo-shadow-color)));
  }
  .neo-card[data-variant='concave'] {
    background: linear-gradient(var(--neo-angle), color-mix(in srgb, var(--neo-bg) 96%, var(--neo-shadow-color)), color-mix(in srgb, var(--neo-bg) 92%, var(--neo-light-color)));
  }
  .neo-card[data-theme='dark'],
  :global(.dark) .neo-card[data-theme='auto'],
  :global([data-theme='dark']) .neo-card[data-theme='auto'] {
    --neo-base: #24262d;
    --neo-shadow-color: #000000;
    --neo-light-color: #24262d;
    --neo-highlight-strength: 0%;
    --neo-shadow-strength: calc(var(--neo-strength) * 2.8);
    --neo-text: #e8e9ee;
  }
  @media (prefers-color-scheme: dark) {
    .neo-card[data-theme='auto'] {
      --neo-base: #24262d;
      --neo-shadow-color: #000000;
      --neo-light-color: #24262d;
      --neo-highlight-strength: 0%;
      --neo-shadow-strength: calc(var(--neo-strength) * 2.8);
      --neo-text: #e8e9ee;
    }
    :global(.light) .neo-card[data-theme='auto'],
    :global([data-theme='light']) .neo-card[data-theme='auto'] {
      --neo-base: #e9eaee;
      --neo-shadow-color: #444e70;
      --neo-light-color: #ffffff;
      --neo-highlight-strength: calc(var(--neo-strength) * 2.8);
      --neo-shadow-strength: var(--neo-strength);
      --neo-text: #303440;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .neo-card { transition: none; }
  }
</style>
