export { default as ContentNavigation } from './components/content/ContentNavigation.svelte';
export { default as TableOfContents } from './components/docs/TableOfContents.svelte';
export { default as ContentSidebar } from './components/content/ContentSidebar.svelte';
export { default as DocShareActions } from './components/docs/DocShareActions.svelte';
export { default as MobileDocShareActions } from './components/docs/MobileDocShareActions.svelte';
export { default as CommandPalette } from './components/content/search/CommandPalette.svelte';
export { default as ScrollArea } from './components/ui-registry/ScrollArea.svelte';
export { default as DiaText } from './components/ui-registry/DiaText.svelte';
export { default as LogoReveal } from './components/ui-registry/LogoReveal.svelte';
export { default as LogoLoader } from './components/ui-registry/LogoLoader.svelte';
export { default as Svelosophy } from './components/ui-registry/Svelosophy.svelte';
export { default as AnalyticsIllustr } from './components/ui-registry/AnalyticsIllustr.svelte';
export type { LogoRevealProps } from './components/ui-registry/LogoReveal.svelte';
export type { LogoLoaderProps } from './components/ui-registry/LogoLoader.svelte';
export type { SvelosophyProps } from './components/ui-registry/Svelosophy.svelte';
export type { AnalyticsIllustrProps } from './components/ui-registry/AnalyticsIllustr.svelte';
export {
	DEFAULT_LOGO_COLOR,
	DEFAULT_LOGO_MASK_SRC,
	DEFAULT_LOGO_SRC
} from './components/ui-registry/logo-webgl';
export { default as InstallationTabs } from './components/docs/InstallationTabs.svelte';
export { default as Step } from './components/docs/markdown/Step.svelte';
export { default as Steps } from './components/docs/markdown/Steps.svelte';
export { default as ComponentPreview } from './components/docs/ComponentPreview.svelte';
export {
  type ComponentPreviewControl,
  type ComponentPreviewValue,
  type ComponentPreviewValues,
  type SourceTab
} from './components/docs/component-preview/types';

export { brandingConfig } from './config/branding';
export { siteConfig, type SiteConfig } from './config/site';
export {
  availablePackageManagers,
  contentUiDefaults,
  mergeSectionUiConfig,
  resolveAssistantUrls,
  resolveRepositoryFileUrl,
  resolveTocSelector,
  type ContentUiConfig,
  type PackageManagerOption
} from './config/content-ui';

export { themeStore, type Theme } from './stores/theme.svelte';
