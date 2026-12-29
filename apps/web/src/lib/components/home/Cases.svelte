<script lang="ts">
  import SolarIcon from "@iconify/svelte/dist/OfflineIcon.svelte";
  import shield from "@iconify-icons/solar/shield-check-bold-duotone";
  import branch from "@iconify-icons/solar/git-branch-bold-duotone";
  import cpu from "@iconify-icons/solar/cpu-bolt-bold-duotone";
  import chevron from "@iconify-icons/solar/alt-arrow-down-bold-duotone";
  import search from "@iconify-icons/solar/magnifer-bold-duotone";
  import book from "@iconify-icons/solar/book-bold-duotone";
  import Badge from "$lib/components/ui-registry/Badge.svelte";

  const cases = [
    {
      topic: "Защита приложений",
      icon: shield,
      metric: "−98,15%",
      label: "ложных блокировок",
      text: "Обучил собственную модель для ML WAF и сравнил её с моделью open-appsec на внутренней выборке из 62 737 примеров. Число ложных блокировок снизилось с 10 575 до 196, а сбалансированная точность (Balanced Accuracy) выросла с 86,68% до 99,47%.",
    },
    {
      topic: "DevSecOps",
      icon: branch,
      metric: "В 2,75 раза",
      label: "быстрее",
      text: "Для Opensophy NGFW автоматизировал проверки и обучение модели в GitHub Actions. Цикл сократился с 5,5 до 2 часов, из них 15–30 минут требуют участия инженера. Настроил SAST, DAST, сбор SBOM, подпись артефактов и еженедельные отчёты по безопасности.",
    },
    {
      topic: "ИИ-агенты",
      icon: cpu,
      metric: "−75%",
      label: "ручной работы",
      text: "Создал ИИ-бота для сбора и обработки новостей кибербезопасности. Подготовка выпуска занимает 30 минут вместо 120. Другой мой агент помогает управлять инфраструктурой.",
    },
    {
      topic: "Поиск по документам",
      icon: search,
      metric: "≈90%",
      label: "экономии времени на поиске",
      text: "Внедрил ИИ-поиск по внутренней документации образовательных и консалтинговых организаций. Сотрудники находят ответ за 1–2 минуты вместо 10–20.",
    },
    {
      topic: "Открытые знания",
      icon: book,
      metric: "50 000",
      label: "читателей в месяц",
      text: "Пишу на темы DevSecOps.",
    },
  ];
</script>

<section id="cases" aria-labelledby="cases-title">
  <div class="flex justify-center">
    <Badge variant="accent" class="uppercase tracking-[0.14em]">Кейсы</Badge>
  </div>
  <h2 id="cases-title">Результаты в цифрах</h2>
  {#each cases as item (item.topic)}
    <details>
      <summary>
        <span class="icon" aria-hidden="true"
          ><SolarIcon icon={item.icon} width={34} /></span
        >
        <span class="topic">{item.topic}</span>
        <span class="result"><strong>{item.metric}</strong> {item.label}</span>
        <span class="arrow" aria-hidden="true"
          ><SolarIcon icon={chevron} width={22} /></span
        >
      </summary>
      <p>{item.text}</p>
    </details>
  {/each}
</section>

<style>
  section {
    width: 100%;
    padding-inline: max(1.5rem, 6vw, (100% - 68rem) / 2);
    padding-bottom: clamp(4rem, 8vw, 8rem);
    color: var(--foreground);
    scroll-margin-top: 6rem;
  }
  h2 {
    margin-block: 1rem clamp(2.5rem, 5vw, 4rem);
    font-size: clamp(2rem, 3.5vw, 2.65rem);
    line-height: 1.1;
    font-weight: 650;
    letter-spacing: -0.052em;
    text-wrap: balance;
  }

  details {
    --icon: 2.25rem;
    --gap: 1.1rem;
    --rule: 1px solid color-mix(in srgb, currentColor 14%, transparent);
    border-bottom: var(--rule);
  }
  details:first-of-type {
    border-top: var(--rule);
  }
  summary {
    display: grid;
    grid-template-columns: var(--icon) 1fr 1.6fr auto;
    gap: var(--gap);
    align-items: center;
    padding-block: 1.55rem;
    cursor: pointer;
    list-style: none;
    letter-spacing: -0.03em;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  .icon,
  .arrow {
    display: grid;
    place-items: center;
  }
  .icon,
  summary:hover .arrow,
  details[open] .arrow {
    color: var(--accent);
  }
  .arrow {
    color: var(--foreground-muted);
  }
  details[open] .arrow {
    transform: rotate(180deg);
  }
  @media (prefers-reduced-motion: no-preference) {
    .arrow {
      transition: transform 0.2s ease;
    }
  }
  .topic {
    font-size: clamp(1.1rem, 1.8vw, 1.4rem);
    font-weight: 550;
  }
  .result {
    color: color-mix(in srgb, var(--foreground) 75%, var(--background));
    font-size: clamp(1rem, 1.6vw, 1.2rem);
  }
  strong {
    color: var(--foreground);
    font-size: 1.22em;
    font-weight: 600;
    letter-spacing: -0.035em;
  }
  p {
    margin: -0.25rem 2rem 1.75rem calc(var(--icon) + var(--gap));
    max-width: 46rem;
    line-height: 1.6;
    color: color-mix(in srgb, var(--foreground) 76%, var(--background));
    text-wrap: pretty;
  }
  @media (max-width: 800px) {
    details {
      --gap: 0.75rem;
    }
    summary {
      grid-template-columns: var(--icon) 1fr auto;
      row-gap: 0.25rem;
      padding-block: 1.25rem;
    }
    .icon,
    .arrow {
      grid-row: 1 / 3;
    }
    .arrow {
      grid-column: 3;
    }
    .result {
      grid-column: 2;
      font-size: 0.95rem;
      line-height: 1.35;
    }
    p {
      margin-inline: 0;
      font-size: 0.95rem;
    }
  }
</style>
