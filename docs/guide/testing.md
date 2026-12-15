---
title: Testing
---

# Testing

This page shows how to unit test components that use Transvision with the in-memory `FakeTranslationProvider` from the `transvision/testing` entry point.

## FakeTranslationProvider

```ts
import { FakeTranslationProvider } from 'transvision/testing';
```

It extends `TranslationProvider` and keeps messages in memory:

- `seed(namespace, language, translations)` stores messages for a namespace and language (it replaces what was seeded for that pair).
- `loadNamespace(namespace, language)` returns the seeded messages, or an empty object for a pair you did not seed.
- `saveMessage(namespace, language, key, value)` writes into the same in-memory data, so a later `loadNamespace` returns the saved value. Because it implements `saveMessage`, `canSaveMessages()` is `true`.

## A full TestBed example

```ts
import { TestBed } from '@angular/core/testing';
import { provideTranslation, TranslationFacade, TranslationProvider } from 'transvision';
import { FakeTranslationProvider } from 'transvision/testing';

describe('translations', () => {
  let provider: FakeTranslationProvider;

  beforeEach(() => {
    provider = new FakeTranslationProvider();
    provider.seed('common', 'en', { save: 'Save', greeting: 'Hello {name}' });
    provider.seed('common', 'fr', { save: 'Enregistrer' });

    TestBed.configureTestingModule({
      providers: [
        provideTranslation({
          defaultLanguage: 'en',
          fallbackLanguage: 'en',
          availableLanguages: ['en', 'fr'],
          missingKeyStrategy: 'raw-key',
        }),
        { provide: TranslationProvider, useValue: provider },
      ],
    });
  });

  it('translates a loaded message', async () => {
    const t = TestBed.inject(TranslationFacade);
    await t.loadNamespace('common');

    expect(t.translate('common.save')).toBe('Save');
    expect(t.translate('common.greeting', { name: 'Ada' })).toBe('Hello Ada');
  });

  it('falls back to the fallback language', async () => {
    const t = TestBed.inject(TranslationFacade);
    t.setLanguage('fr');
    await t.loadNamespace('common');

    expect(t.translate('common.save')).toBe('Enregistrer');
    expect(t.translate('common.greeting', { name: 'Ada' })).toBe('Hello Ada');
  });
});
```

Seed the provider before the first `loadNamespace` call. Loaded data is cached per language and namespace, so seeding after a namespace has been loaded does not change what the facade sees.
