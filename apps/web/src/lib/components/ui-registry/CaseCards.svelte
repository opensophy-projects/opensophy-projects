<script lang="ts">
  import AreaChart from "$lib/components/charts/AreaChart.svelte";
  import type { ChartConfig } from "$lib/components/charts/chart-utils";
  import Electriclogo from "./Electriclogo.svelte";
  import { themeStore } from "$lib/stores/theme.svelte";

  // Illustrative trend only: no measured monthly time series was provided.
  const audienceTrend = [40, 45, 60, 60, 50, 60]
    .map((value, index) => ({ period: String(index + 1), value }));
  const audienceConfig = {
    value: { label: "Условная динамика", colors: { light: ["#f43f5e"], dark: ["#f43f5e"] } }
  } satisfies ChartConfig;
  const agentVisible = ["мониторинг состояния серверов", "диагностика неполадок", "помощь инженерам"];
  const agentHidden = ["управление инфраструктурой", "автоматизация рутинных операций"];
</script>

<section class="services-grid cases-grid">
  <style>
    /* ── Grid layout ─────────────────────────────────────────────────── */
    .services-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: auto auto auto;
      gap: 0.75rem;
      width: 100%;
      box-sizing: border-box;
    }
    @media (max-width: 600px) {
      .services-grid {
        grid-template-columns: 1fr;
      }
    }
    /* ── Shared card shell ────────────────────────────────────────────── */
    .card-shell {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      border-radius: 0.75rem;
      background: var(--background-inset);
      padding: 0.375rem;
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
      box-shadow:
        0 -0.5px rgba(255, 255, 255, 0.08),
        0 4px 8px rgba(0, 0, 0, 0.06),
        0 0 0 0.5px oklch(from var(--highlight) l c h / 8%),
        0 1px 6px -4px #000;
    }

    /* ── Visual areas ────────────────────────────────────────────────── */
    .visual-area {
      position: relative;
      height: 9rem;
      overflow: hidden;
      flex-shrink: 0;
    }

    /* ── Card text ───────────────────────────────────────────────────── */
    .card-body {
      padding: 1rem 1.25rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      flex: 1;
    }

    .card-badge {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--foreground-muted, rgba(255, 255, 255, 0.4));
      margin-bottom: 0.25rem;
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
    }

    .pt-visual {
      position: absolute;
      inset: 0;
    }

    /* vertical centre line */
    .pt-vline {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 1px;
      background: color-mix(in srgb, var(--foreground, #fff) 12%, transparent);
    }

    /* outer arc */
    .pt-arc-outer {
      position: absolute;
      left: -3rem;
      right: -3rem;
      top: 1.2rem;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid
        color-mix(in srgb, var(--foreground, #fff) 10%, transparent);
    }

    /* outer arc accent half */
    .pt-arc-outer-accent {
      position: absolute;
      left: -3rem;
      right: -3rem;
      top: 1.2rem;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid var(--accent, #e8834a);
      /* show only right half */
      -webkit-mask-image: linear-gradient(90deg, transparent 50%, black 50%);
      mask-image: linear-gradient(90deg, transparent 50%, black 50%);
    }

    /* inner arc */
    .pt-arc-inner {
      position: absolute;
      left: 0;
      right: 0;
      top: 3.5rem;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid
        color-mix(in srgb, var(--foreground, #fff) 10%, transparent);
    }

    /* inner arc accent half */
    .pt-arc-inner-accent {
      position: absolute;
      left: 0;
      right: 0;
      top: 3.5rem;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid var(--accent, #e8834a);
      -webkit-mask-image: linear-gradient(90deg, black 50%, transparent 50%);
      mask-image: linear-gradient(90deg, black 50%, transparent 50%);
    }

    .auto-visual {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1.25rem 1.5rem 0.5rem;
      gap: 0.45rem;
      height: 100%;
      position: relative;
    }

    .auto-item {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      width: 100%;
      max-width: 32rem;
      min-height: 2rem;
      padding: 0.42rem 0.75rem;
      border-radius: 999px;
      border: 1px solid var(--border, rgba(255, 255, 255, 0.1));
      background: color-mix(in srgb, var(--background-inset) 70%, transparent);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.7rem;
      color: var(--foreground-muted, rgba(255, 255, 255, 0.55));
      overflow: hidden;
    }

    .auto-item span:last-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }

    .auto-check {
      display: grid;
      place-items: center;
      flex: 0 0 1.1rem;
      width: 1.1rem;
      height: 1.1rem;
      border-radius: 50%;
      background: var(--accent, #e8834a);
      color: #fff;
      font-size: 0.6rem;
      font-weight: 800;
    }

    .auto-hidden {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.45rem;
      width: 100%;
      opacity: 0.42;
      -webkit-mask-image: linear-gradient(180deg, black 0%, transparent 100%);
      mask-image: linear-gradient(180deg, black 0%, transparent 100%);
    }

    .auto-item-muted .auto-check {
      background: color-mix(
        in srgb,
        var(--accent, #e8834a) 35%,
        rgba(255, 255, 255, 0.15)
      );
    }

    /* full-width card gets a wider visual and shorter min-height */
    .card-automation .card-inner {
      min-height: 10rem;
      flex-direction: row;
    }

    .card-automation .visual-area {
      width: 52%;
      height: auto;
      flex-shrink: 0;
      border-radius: 0 0 0 0.5rem;
    }

    .card-automation .card-body {
      flex: 1;
      justify-content: center;
    }

    @media (max-width: 600px) {
      .card-automation .card-inner {
        flex-direction: column;
      }
      .card-automation .visual-area {
        width: 100%;
        height: 9rem;
      }
    }

  </style>
    <div class="card-shell case-wide">
      <div class="card-inner case-audience">
        <div class="visual-area case-chart">
          <div class="case-chart-fade">
          <AreaChart data={audienceTrend} config={audienceConfig} xDataKey="period"
            variant="gradient" strokeVariant="dashed" curveType="linear"
            dot="colored-border" grid={true} xAxis={false} yAxis={false} tooltip={false}
            ariaLabel="Схематичная динамика аудитории, не фактические данные по месяцам"
            class="h-full w-full" />
          </div>
        </div>
        <div class="card-body">
          <p class="card-badge">Открытые знания</p>
          <h3 class="card-title case-stat">≈ 50 000 читателей в месяц</h3>
          <p class="card-desc">Я создаю учебные материалы, разбираю технические кейсы и публикую исследования. Мои материалы ежемесячно читают в среднем 50 тысяч человек.</p>
        </div>
      </div>
    </div>
    <div class="card-shell case-half">
      <div class="card-inner">
        <div class="visual-area case-logo" aria-hidden="true">
          <Electriclogo theme={themeStore.isDark ? "dark" : "light"} color="#f43f5e" glowColor="#f43f5e"
            scale={0.57} intensity={themeStore.isDark ? 0.78 : 1} glow={themeStore.isDark ? 0.58 : 0.75}
            thickness={1.3} />
        </div>
        <div class="card-body">
          <p class="card-badge">Дизайн и разработка</p>
          <h3 class="card-title">Интерфейсы с характером</h3>
          <p class="card-desc">Я проектирую и разрабатываю интерфейсы, создаю визуальный дизайн, интерактивную графику и анимации. Особое внимание уделяю удобству и пользовательскому опыту.</p>
        </div>
      </div>
    </div>
    <div class="card-shell case-half">
      <div class="card-inner">
        <div class="visual-area case-visual">
          <div class="pt-visual" aria-hidden="true">
            <div class="pt-vline"></div>
            <div class="pt-arc-outer"></div>
            <div class="pt-arc-outer-accent"></div>
            <div class="pt-arc-inner"></div>
            <div class="pt-arc-inner-accent"></div>
          </div>
        </div>
        <div class="card-body">
          <p class="card-badge">Кибербезопасность</p>
          <h3 class="card-title">От WAF к NGFW</h3>
          <p class="card-desc">Я разработал WAF на базе машинного обучения для защиты веб-приложений. Сейчас развиваю решение в направлении межсетевого экрана нового поколения (NGFW).</p>
        </div>
      </div>
    </div>
    <div class="card-shell card-automation case-wide">
      <div class="card-inner">
        <div class="visual-area">
          <div class="auto-visual" aria-hidden="true">
            {#each agentVisible as item (item)}
              <div class="auto-item"><span class="auto-check">✓</span><span>{item}</span></div>
            {/each}
            <div class="auto-hidden">
              {#each agentHidden as item (item)}
                <div class="auto-item auto-item-muted"><span class="auto-check">✓</span><span>{item}</span></div>
              {/each}
            </div>
          </div>
        </div>
        <div class="card-body">
          <p class="card-badge">Автоматизация</p>
          <h3 class="card-title">Агентная инфраструктура</h3>
          <p class="card-desc">Я разработал агентов для управления серверами и поддержки инженеров. Они помогают отслеживать состояние инфраструктуры, диагностировать проблемы и автоматизировать рутинные задачи.</p>
        </div>
      </div>
    </div>
</section>

<style>
  .cases-grid { grid-template-rows: auto; }
  .cases-grid .case-wide { grid-column: 1 / -1; grid-row: auto; }
  .cases-grid .case-half { grid-column: auto; grid-row: auto; }
  .cases-grid .card-inner { height: 100%; }
  .cases-grid .case-audience { min-height: 0; }
  .cases-grid .case-chart { height: 13rem; padding: 1rem 1rem 1.5rem; }
  .case-chart-fade { width: 100%; height: 100%; mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent); }
  .cases-grid .case-logo { padding: 0.5rem 1rem 1rem; box-sizing: border-box; }
  .cases-grid .case-logo, .cases-grid .case-visual { height: 13rem; }
  .cases-grid .card-title { font-size: clamp(1.15rem, 2vw, 1.5rem); }
  .cases-grid .card-title.case-stat { font-size: clamp(1.6rem, 3.5vw, 2.5rem); }
  .cases-grid .card-desc { font-size: 1rem; }
  .cases-grid .card-automation .card-inner { min-height: 16rem; }
  @media (max-width: 600px) {
    .cases-grid .case-half, .cases-grid .case-wide { grid-column: 1; }
    .cases-grid .card-automation .visual-area { height: 12rem; }
  }
</style>
