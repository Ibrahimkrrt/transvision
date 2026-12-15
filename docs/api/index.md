---
title: API overview
---

# API overview

Everything below is exported from `transvision`, except `FakeTranslationProvider`, which comes from `transvision/testing`.

| Export                                                               | Kind             | Description                                                        |
| -------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------ |
| [`provideTranslation`](/api/provide-translation)                     | function         | Registers the library configuration in your application providers. |
| [`TranslationConfig`](/api/provide-translation#translationconfig)    | interface (type) | The configuration object passed to `provideTranslation`.           |
| [`TranslationFacade`](/api/translation-facade)                       | service          | Translate keys, load namespaces, switch language, edit messages.   |
| [`TranslationProvider`](/api/translation-provider)                   | abstract class   | The contract you implement to supply messages from any source.     |
| [`I18nModeService`](/api/i18n-mode#i18nmodeservice)                  | service          | Holds the current dev-tools mode as a read-only signal.            |
| [`I18nMode`](/api/i18n-mode#i18nmode)                                | enum             | The four modes: runtime, inspect, edit and qa.                     |
| [`DevtoolsButtonComponent`](/api/components#devtoolsbuttoncomponent) | component        | The floating `<tv-devtools-button />` mode switcher.               |
| [`TvEditableDirective`](/api/components#tveditabledirective)         | directive        | The `tvEditable` attribute that marks an element as editable.      |
| [`EditOverlayComponent`](/api/components#editoverlaycomponent)       | component        | The `<tv-edit-overlay />` editor shown in edit mode.               |
| [`FakeTranslationProvider`](/api/testing#faketranslationprovider)    | class            | An in-memory provider for tests, from `transvision/testing`.       |

For behavior and concepts, see the [guide](/guide/concepts).
