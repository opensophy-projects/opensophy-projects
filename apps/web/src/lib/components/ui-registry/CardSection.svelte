<script lang="ts">
  import CaseCards from './CaseCards.svelte';
  import ServicesGrid from './ServicesGrid.svelte';

  let { variant = "services" }: { variant?: "services" | "cases" } = $props();
</script>

{#if variant === "cases"}
  <CaseCards />
{:else}
  <ServicesGrid />
{/if}
