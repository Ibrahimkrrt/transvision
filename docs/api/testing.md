---
title: Testing
---

# Testing

Imported from the secondary entry point `transvision/testing`. See [Testing](/guide/testing) for usage in specs.

## FakeTranslationProvider

Source: `projects/transvision/testing/src/fake-translation-provider.ts:8`.

```ts
@Injectable()
class FakeTranslationProvider extends TranslationProvider {
  seed(namespace: string, language: string, translations: Record<string, string>): void;
  loadNamespace(namespace: string, language: string): Observable<Record<string, string>>;
  saveMessage(namespace: string, language: string, key: string, value: string): Observable<void>;
}
```

An in-memory [`TranslationProvider`](/api/translation-provider). Unlike the abstract base, it implements `saveMessage`.

### seed

| Name           | Type                     | Description                                               |
| -------------- | ------------------------ | --------------------------------------------------------- |
| `namespace`    | `string`                 | The namespace to fill.                                    |
| `language`     | `string`                 | The language to fill.                                     |
| `translations` | `Record<string, string>` | Messages for that pair. Replaces any earlier seed for it. |

Returns `void`.

### loadNamespace

Returns `of(...)` the seeded messages for the pair, or `{}` if nothing was seeded.

### saveMessage

Merges `key: value` into the stored messages for the pair, so a later `loadNamespace` returns it. Returns an observable that emits `undefined` and completes.

## Example

```ts
import { TestBed } from '@angular/core/testing';
import { TranslationProvider, provideTranslation } from 'transvision';
import { FakeTranslationProvider } from 'transvision/testing';

const fake = new FakeTranslationProvider();
fake.seed('common', 'en', { save: 'Save' });

TestBed.configureTestingModule({
  providers: [
    provideTranslation({
      defaultLanguage: 'en',
      fallbackLanguage: 'en',
      availableLanguages: ['en'],
      missingKeyStrategy: 'raw-key',
    }),
    { provide: TranslationProvider, useValue: fake },
  ],
});
```
