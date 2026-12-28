<script lang="ts">
  import FlameWrap from './FlameWrap.svelte';
  import AsciiShape from './AsciiShape.svelte';
  import { services, type Service } from './services';
  const flameColor: [number, number, number] = [0.956, 0.247, 0.369];
</script>

{#snippet card(s: Service)}
  <div class="card-shell" class:card-wide={s.wide}>
    <div class="card-inner">
      <div class="visual-area">
        <AsciiShape shape={s.visual} glyphSize={5} size={s.visual === 'pipeline' ? 1.65 : 1.08}
          glow={0.28} shine={0.35} shadow={0.35} spin={0.65} draggable={false} clickStorm={false} />
      </div>
      <div class="card-body">
        <div class="card-meta">
          <p class="card-badge">Услуга</p>
          {#if s.recommended}
            <span class="card-tag">Рекомендуется</span>
          {/if}
        </div>
        <h3 class="card-title">{s.title}</h3>
        <p class="card-desc">{s.description}</p>
      </div>
    </div>
  </div>
{/snippet}

<section class="services-grid">
  {#each services as s (s.id)}
    <div class="service" class:service-wide={s.wide} class:flame-slot={s.recommended}>
      {#if s.recommended}
        <FlameWrap
          color={flameColor}
          radius={12}
          height={90}
          spread={8}
          intensity={0.5}
          sparks={1.2}
          smoke={1}
          scorch={0}
        >
          {@render card(s)}
        </FlameWrap>
      {:else}
        {@render card(s)}
      {/if}
    </div>
  {/each}
  <aside class="pricing-note">
    <strong>Стоимость по договорённости</strong>
    <p>Оценю объём работ и согласую с вами цену и сроки до начала проекта.</p>
  </aside>
</section>

<style>
  .services-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    width: 100%;
    box-sizing: border-box;
  }

  .service {
    min-width: 0;
  }

  .service-wide {
    grid-column: 1 / -1;
  }

  .flame-slot {
    margin-top: 2.5rem;
  }

  @media (max-width: 600px) {
    .services-grid {
      grid-template-columns: 1fr;
    }
    .service-wide {
      grid-column: 1;
    }
  }

  .card-shell {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border-radius: 0.75rem;
    background: var(--background-inset);
    padding: 0.375rem;
    height: 100%;
    box-sizing: border-box;
    box-shadow:
      inset 0px 1px 1px -0.5px rgba(0, 0, 0, 0.06),
      inset 0px 3px 3px -1.5px rgba(0, 0, 0, 0.06),
      inset 0px 6px 6px -3px rgba(0, 0, 0, 0.06),
      inset 0 -0.5px rgba(255, 255, 255, 0.08),
      inset 0 0 0 0.5px oklch(from var(--highlight) l c h / 8%);
  }

  .card-inner {
    position: relative;
    border-radius: 0.5rem;
    border: 1px solid var(--border);
    background: var(--background);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 18rem;
    height: 100%;
    box-sizing: border-box;
    box-shadow:
      0 -0.5px rgba(255, 255, 255, 0.08),
      0 4px 8px rgba(0, 0, 0, 0.06),
      0 0 0 0.5px oklch(from var(--highlight) l c h / 8%),
      0 1px 6px -4px #000;
  }

  .card-wide .card-inner {
    min-height: 11rem;
    flex-direction: row;
  }
  .card-wide .visual-area {
    width: 46%;
    height: auto;
    min-height: 11rem;
    flex-shrink: 0;
  }
  .card-wide .card-body {
    flex: 1;
    justify-content: center;
  }

  @media (max-width: 600px) {
    .card-wide .card-inner {
      flex-direction: column;
    }
    .card-wide .visual-area {
      width: 100%;
      height: 9.5rem;
    }
  }

  .visual-area {
    position: relative;
    height: 9.5rem;
    overflow: hidden;
    flex-shrink: 0;
  }

  .card-body {
    padding: 1rem 1.25rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    flex: 1;
  }

  .card-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
  }

  .card-badge {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--foreground-muted, rgba(255, 255, 255, 0.4));
    margin: 0;
  }

  .card-tag {
    display: inline-flex;
    align-items: center;
    height: 1.2rem;
    padding: 0 0.5rem;
    border-radius: 999px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.55rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent, #e8834a);
    background: color-mix(in srgb, var(--accent, #e8834a) 12%, transparent);
    border: 1px solid color-mix(in srgb, var(--accent, #e8834a) 35%, transparent);
  }

  .card-title {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.3;
    color: var(--foreground);
    margin: 0;
  }

  .card-desc {
    font-size: 0.82rem;
    line-height: 1.6;
    color: var(--foreground-muted, rgba(255, 255, 255, 0.55));
    margin: 0;
    flex: 1;
  }

  .pricing-note {
    grid-column: 1 / -1;
    padding: 1rem 1.25rem;
    border-radius: 0.75rem;
    border: 1px solid color-mix(in srgb, var(--accent) 22%, var(--border));
    background: color-mix(in srgb, var(--accent) 4%, var(--background));
    font-size: 0.95rem;
    line-height: 1.5;
  }

  .pricing-note strong {
    color: var(--foreground);
    font-weight: 600;
  }

  .pricing-note p {
    margin: 0.25rem 0 0;
    color: var(--foreground-muted);
    font-size: 0.875rem;
  }

  @media (min-width: 768px) {
    .card-title {
      font-size: 1.125rem;
    }
    .card-desc {
      font-size: 0.9rem;
    }
    .card-badge {
      font-size: 0.65rem;
    }
    .card-tag {
      font-size: 0.6rem;
    }
  }

</style>
