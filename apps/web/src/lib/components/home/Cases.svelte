<script lang="ts">
  import SolarIcon from "@iconify/svelte/dist/OfflineIcon.svelte";
  import shield from "@iconify-icons/solar/shield-check-bold-duotone";
  import branch from "@iconify-icons/solar/git-branch-bold-duotone";
  import bot from "@iconify-icons/solar/chat-round-bold-duotone";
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
      icon: bot,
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
      text: "Пишу о Linux, Docker и безопасности. Разбираю задачи на практике и открыто делюсь решениями, чтобы другим не приходилось собирать информацию по крупицам.",
    },
  ];
</script>

<section id="cases" aria-labelledby="cases-title">
  <Badge variant="accent" class="uppercase tracking-[0.14em]">Кейсы</Badge>
  <h2 id="cases-title">Результаты в цифрах</h2>
  <ul>
    {#each cases as item (item.topic)}
      <li>
        <div class="topic">
          <span aria-hidden="true"
            ><SolarIcon icon={item.icon} width={40} /></span
          >
          {item.topic}
        </div>
        <h3><strong>{item.metric}</strong> {item.label}</h3>
        <p>{item.text}</p>
      </li>
    {/each}
  </ul>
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
  ul {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: clamp(2.75rem, 5vw, 4.5rem) clamp(1.5rem, 3.5vw, 3rem);
  }
  li {
    grid-column: span 2;
    display: grid;
    grid-row: span 3;
    grid-template-rows: subgrid;
    row-gap: 1rem;
  }
  li:nth-child(-n + 2) {
    grid-column: span 3;
  }
  .topic {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-weight: 500;
    font-size: 0.95rem;
  }
  .topic span {
    color: var(--accent);
    filter: drop-shadow(
      0 0 14px color-mix(in srgb, var(--accent) 25%, transparent)
    );
  }
  h3 {
    font-size: clamp(1.25rem, 2vw, 1.55rem);
    font-weight: 500;
    line-height: 1.15;
    letter-spacing: -0.035em;
    text-wrap: balance;
  }
  strong {
    display: block;
    font-size: clamp(2.45rem, 4vw, 3.25rem);
    letter-spacing: -0.055em;
    font-weight: 600;
    margin-bottom: 0.3rem;
  }
  p {
    color: color-mix(in srgb, var(--foreground) 70%, var(--background));
    line-height: 1.5;
    text-wrap: pretty;
  }
  @media (max-width: 900px) {
    li {
      grid-column: span 3;
    }
    li:last-child {
      grid-column: 1/-1;
      max-width: 32rem;
    }
  }
  @media (max-width: 640px) {
    ul {
      grid-template-columns: 1fr;
    }
    li,
    li:nth-child(-n + 2) {
      grid-column: 1;
      row-gap: 0.75rem;
    }
  }
</style>
