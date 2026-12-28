<script lang="ts">
  import { ComponentPreview } from '$lib';
  import NeumorphicCard from '$lib/components/ui-registry/NeumorphicCard.svelte';
  import source from '$lib/components/ui-registry/NeumorphicCard.svelte?raw';
  import type { ComponentPreviewControl } from '$lib/components/docs/component-preview/types';

  const controls: ComponentPreviewControl[] = [
    { type: 'select', name: 'variant', label: 'Вариант', defaultValue: 'raised', options: [
      { label: 'Raised', value: 'raised' }, { label: 'Inset', value: 'inset' },
      { label: 'Flat', value: 'flat' }, { label: 'Convex', value: 'convex' },
      { label: 'Concave', value: 'concave' }
    ] },
    { type: 'select', name: 'theme', label: 'Тема', defaultValue: 'auto', options: [
      { label: 'Auto', value: 'auto' }, { label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }
    ] },
    { type: 'number', name: 'radius', label: 'Радиус', defaultValue: 24, min: 0, max: 64, step: 1, unit: 'px' },
    { type: 'number', name: 'depth', label: 'Глубина', defaultValue: 10, min: 0, max: 32, step: 1, unit: 'px' },
    { type: 'number', name: 'blur', label: 'Размытие', defaultValue: 22, min: 0, max: 64, step: 1, unit: 'px' },
    { type: 'number', name: 'intensity', label: 'Интенсивность', defaultValue: 0.22, min: 0, max: 1, step: 0.01 },
    { type: 'number', name: 'angle', label: 'Угол', defaultValue: 45, min: 0, max: 360, step: 1, unit: '°' },
    { type: 'number', name: 'padding', label: 'Отступ', defaultValue: 24, min: 0, max: 48, step: 1, unit: 'px' },
    { type: 'select', name: 'background', label: 'Фон', defaultValue: '', options: [
      { label: 'Background inset', value: '' },
      { label: 'Background', value: 'var(--color-background)' },
      { label: 'Background muted', value: 'var(--color-background-muted)' },
      { label: 'Accent', value: 'var(--color-accent)' }
    ] }
  ];
</script>

<ComponentPreview controls={controls} sources={[{ name: 'NeumorphicCard.svelte', code: source, language: 'svelte' }]}>
  {#snippet children(values)}
    <div class="w-full max-w-md p-12">
      <NeumorphicCard
        variant={values.variant as 'raised' | 'inset' | 'flat' | 'convex' | 'concave'}
        theme={values.theme as 'auto' | 'light' | 'dark'}
        radius={Number(values.radius)}
        depth={Number(values.depth)}
        blur={Number(values.blur)}
        intensity={Number(values.intensity)}
        angle={Number(values.angle)}
        padding={Number(values.padding)}
        background={String(values.background || '') || undefined}
      >
        <h3 class="font-semibold text-lg">Рельефная карточка</h3>
        <p class="mt-2 text-sm">Мягкий свет, объём и настраиваемая поверхность.</p>
      </NeumorphicCard>
    </div>
  {/snippet}
</ComponentPreview>
