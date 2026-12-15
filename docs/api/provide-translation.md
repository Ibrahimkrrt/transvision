---
title: provideTranslation
---

# provideTranslation

Registers the library configuration. Call it once in your application providers.

Source: `projects/transvision/src/lib/provide-translation.ts:5`.

```ts
function provideTranslation(config: TranslationConfig): EnvironmentProviders;
```

## Parameters

| Name     | Type                                      | Description                |
| -------- | ----------------------------------------- | -------------------------- |
| `config` | [`TranslationConfig`](#translationconfig) | The library configuration. |

## Returns

`EnvironmentProviders`, ready to add to `providers` in your application config.

## Notes

You also need to provide a [`TranslationProvider`](/api/translation-provider) implementation. See [Providers](/guide/providers).

## Example

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTranslation } from 'transvision';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTranslation({
      defaultLanguage: 'en',
      fallbackLanguage: 'en',
      availableLanguages: ['en', 'fr'],
      missingKeyStrategy: 'marker',
    }),
  ],
};
```

## TranslationConfig

Exported as a type only. Source: `projects/transvision/src/lib/models/translation-config.ts:1`.

```ts
interface TranslationConfig {
  defaultLanguage: string;
  fallbackLanguage: string;
  availableLanguages: string[];
  missingKeyStrategy: 'raw-key' | 'marker';
  onMissingKey?: (key: string, language: string) => void;
}
```

| Field                | Type                      | Description                                                                            |
| -------------------- | ------------------------- | -------------------------------------------------------------------------------------- |
| `defaultLanguage`    | `string`                  | The language active at startup.                                                        |
| `fallbackLanguage`   | `string`                  | Used when a key is missing in the current language.                                    |
| `availableLanguages` | `string[]`                | Every language the app supports.                                                       |
| `missingKeyStrategy` | `'raw-key' \| 'marker'`   | `'raw-key'` returns the key itself. `'marker'` returns `⚠ Missing Translation: <key>`. |
| `onMissingKey`       | `(key, language) => void` | Optional. Called once per newly recorded missing key. Deferred to a microtask.         |

See [Concepts](/guide/concepts) for how fallback and missing keys behave.
