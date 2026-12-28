<script lang="ts">
  import PageSeo from "$lib/components/seo/PageSeo.svelte";
  import SiteMenu from "$lib/components/ui-registry/SiteMenu.svelte";
  import ServicesGrid from "$lib/components/ui-registry/ServicesGrid.svelte";
  import { contactsState } from "$lib/stores/contacts.svelte";

  import { siteConfig } from '$lib/config/site';
  import { services } from '$lib/components/ui-registry/services';

  const servicesStructuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://opensophy.com/#organization",
        name: "Opensophy",
        url: "https://opensophy.com/",
        email: siteConfig.links.serviceEmail,
        sameAs: ["https://github.com/opensophy-projects"]
      },
      {
        "@type": "ItemList",
        name: "Услуги DevSecOps Opensophy",
        description: "Стоимость по договорённости. Объём работ, цену и сроки согласуем до начала проекта.",
        numberOfItems: services.length,
        itemListElement: services.map(({ title, description }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Service",
            name: title,
            serviceType: title,
            description,
            provider: { "@id": "https://opensophy.com/#organization" },
            url: "https://opensophy.com/solutions"
          }
        }))
      }
    ]
  });
</script>

<PageSeo
  title="Услуги DevSecOps и автоматизация — Opensophy"
  description="Внедрение DevSecOps в CI/CD, защита инфраструктуры и цепочки поставок ПО, управление уязвимостями, автоматизация и консалтинг. Стоимость по договорённости."
  keywords={services.map(({ title }) => title)}
  type="website"
/>

<svelte:head>
  <svelte:element this={"script"} type="application/ld+json">
    {servicesStructuredData}
  </svelte:element>
</svelte:head>

<main class="min-h-dvh bg-background text-foreground">
  <SiteMenu />

  <div class="mx-auto w-full max-w-5xl px-4 py-24 md:py-32">
    <h1 class="sr-only">Услуги DevSecOps</h1>

    <ServicesGrid />

    <section class="mt-14 flex flex-wrap justify-center gap-3 text-center">
      <a class="action" href="/data-policy">
        Политика обработки данных
      </a>

      <button class="action primary" onclick={() => contactsState.open()}>
        Заказать услугу
      </button>

      <a class="action" href="/service-policy">
        Политика оказания услуг
      </a>
    </section>

    <section class="service-inquiry" aria-label="Индивидуальный запрос">
      <p>
        Не нашли подходящую услугу? <button
          class="inquiry-link"
          onclick={() => contactsState.open()}
        >Напишите мне</button> — обсужу вашу задачу и подберу решение под ваши потребности.
      </p>
    </section>
  </div>
</main>

<style>
  .service-inquiry {
    margin: 2rem auto 0;
    max-width: 42rem;
    text-align: center;
    color: var(--foreground-muted, var(--foreground));
    font-size: 0.9rem;
    line-height: 1.65;
  }

  .service-inquiry p {
    margin: 0;
  }

  .inquiry-link {
    display: inline;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--accent);
    font: inherit;
    font-weight: 650;
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, var(--accent) 45%, transparent);
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .inquiry-link:hover {
    text-decoration-color: var(--accent);
  }

  .action {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.55rem;
    padding: 0.7rem 1rem;
    font-weight: 600;
  }

  .primary {
    border-color: transparent;
    background: var(--accent);
    color: white;
  }
</style>