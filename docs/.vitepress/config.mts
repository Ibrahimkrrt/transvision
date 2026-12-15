import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'Transvision',
  description:
    'Signals-first Angular i18n with lazy per-namespace loading, ICU plural and interpolation, a pluggable TranslationProvider, and optional in-app Inspect/QA modes and live edit overlay.',
  base: '/transvision/',
  srcExclude: ['superpowers/**'],
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    search: { provider: 'local' },
    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Playground', link: '/playground' },
      { text: 'API', link: '/api/' },
      { text: 'npm', link: 'https://www.npmjs.com/package/transvision' },
      { text: 'Buy Me a Coffee', link: 'https://buymeacoffee.com/ibrahimkrrt' },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/Ibrahimkrrt/transvision' }],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Introduction', link: '/guide/introduction' },
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Core concepts', link: '/guide/concepts' },
          { text: 'Message format', link: '/guide/message-format' },
          { text: 'Providers', link: '/guide/providers' },
          { text: 'Dev tools', link: '/guide/dev-tools' },
          { text: 'Testing', link: '/guide/testing' },
          { text: 'FAQ', link: '/guide/faq' },
        ],
      },
      { text: 'Playground', items: [{ text: 'Playground', link: '/playground' }] },
      {
        text: 'API',
        items: [
          { text: 'API overview', link: '/api/' },
          { text: 'provideTranslation', link: '/api/provide-translation' },
          { text: 'TranslationFacade', link: '/api/translation-facade' },
          { text: 'TranslationProvider', link: '/api/translation-provider' },
          { text: 'I18nModeService and I18nMode', link: '/api/i18n-mode' },
          { text: 'Components and directive', link: '/api/components' },
          { text: 'Testing', link: '/api/testing' },
        ],
      },
    ],
    editLink: {
      pattern: 'https://github.com/Ibrahimkrrt/transvision/edit/main/docs/:path',
    },
    footer: { message: 'Released under the Apache-2.0 License.' },
  },
});
