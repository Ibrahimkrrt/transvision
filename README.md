# Transvision

[![CI](https://github.com/Ibrahimkrrt/transvision/actions/workflows/ci.yml/badge.svg)](https://github.com/Ibrahimkrrt/transvision/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/transvision)](https://www.npmjs.com/package/transvision) [![license](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](https://github.com/Ibrahimkrrt/transvision/blob/main/LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Ibrahimkrrt/transvision/badge)](https://scorecard.dev/viewer/?uri=github.com/Ibrahimkrrt/transvision) [![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/ibrahimkrrt)

Signals-first i18n for Angular. Translations are loaded lazily per namespace, messages support ICU-style plural and interpolation, and a pluggable `TranslationProvider` lets you back it with any source (HTTP API, static JSON, a CMS). It also ships optional in-app dev tooling: Inspect and QA modes that annotate translated elements, and a live edit overlay for saving a message through your provider.

## Install

```bash
npm install transvision
```

Peer dependencies: `@angular/core` ^21.2.0 and `rxjs` ~7.8.0.

## Quick start

Implement a `TranslationProvider`. `loadNamespace` is required; `saveMessage` is optional (without it the edit overlay is read-only).

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TranslationProvider } from 'transvision';

@Injectable()
export class HttpTranslationProvider extends TranslationProvider {
  private readonly http = inject(HttpClient);

  loadNamespace(namespace: string, language: string): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>(`/i18n/${language}/${namespace}.json`);
  }
}
```

Register it with `provideTranslation`:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTranslation, TranslationProvider } from 'transvision';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTranslation({
      defaultLanguage: 'en',
      fallbackLanguage: 'en',
      availableLanguages: ['en', 'fr'],
      missingKeyStrategy: 'raw-key', // or 'marker'
      onMissingKey: (key, language) => console.warn(`Missing ${key} (${language})`),
    }),
    { provide: TranslationProvider, useClass: HttpTranslationProvider },
  ],
};
```

`missingKeyStrategy: 'raw-key'` renders the key itself for a missing message, `'marker'` renders `⚠ Missing Translation: <key>`. `onMissingKey` is optional.

Use `TranslationFacade` in a component. Keys are always `namespace.key`.

```ts
import { Component, inject, OnInit } from '@angular/core';
import { TranslationFacade } from 'transvision';

@Component({
  selector: 'app-cart',
  template: `<h1>{{ t.translate('cart.title') }}</h1>
    <p>{{ t.translate('cart.items', { count: 3 }) }}</p>`,
})
export class CartComponent implements OnInit {
  protected readonly t = inject(TranslationFacade);

  ngOnInit(): void {
    void this.t.loadNamespace('cart'); // loads the current and fallback languages
  }
}
```

Other facade methods: `setLanguage(language)`, `currentLanguage()` (returns a `Signal<string>`), `availableLanguages()`, `loadedNamespaces()`, `missingKeyCount()`, `rawMessage(key, language)`, `canSaveMessages()`, `saveMessage(key, language, value)`, `loadNamespaceForAllLanguages(namespace)`.

A message that is missing in the current language falls back to `fallbackLanguage`. A key without a namespace prefix throws.

## Message format

Supported:

```
Hello {name}
{count, plural, one {# item} other {# items}}
{count, plural, one {{name} has # item} other {{name} has # items}}
```

- `{name}` interpolation (a missing parameter renders as an empty string).
- `{n, plural, ...}` with CLDR category labels (`zero`, `one`, `two`, `few`, `many`, `other`) chosen by `Intl.PluralRules` for the active language. `other` is required.
- `#` inside a plural clause is replaced by the count formatted with `Intl.NumberFormat`.
- Placeholders can be nested inside plural clauses.

Not supported: `select`, `selectordinal`, exact matches such as `=0`, number/date/time argument formats, and escaping of literal braces.

## Dev tools

`I18nModeService` holds the current `I18nMode` as a signal (`mode()`, `setMode(mode)`):

| Mode      | Behavior on elements marked with `tvEditable`                                                  |
| --------- | ---------------------------------------------------------------------------------------------- |
| `runtime` | Untouched (default).                                                                           |
| `inspect` | Adds the `tv-inspect` class, a `data-key` attribute and a `title` tooltip with the key.        |
| `qa`      | Flags keys missing in the current language (resolved only via fallback) with `tv-qa-fallback`. |
| `edit`    | Adds the `tv-editable` class; clicking the element opens the edit overlay.                     |

Wiring:

```ts
import { Component, inject } from '@angular/core';
import {
  DevtoolsButtonComponent,
  EditOverlayComponent,
  TvEditableDirective,
  TranslationFacade,
} from 'transvision';

@Component({
  selector: 'app-root',
  imports: [DevtoolsButtonComponent, EditOverlayComponent, TvEditableDirective],
  template: `
    <h1 [tvEditable]="'cart.title'">{{ t.translate('cart.title') }}</h1>
    <tv-devtools-button />
    <tv-edit-overlay />
  `,
})
export class AppComponent {
  protected readonly t = inject(TranslationFacade);
}
```

- `<tv-devtools-button />` renders a floating panel to switch modes and see the language, loaded namespaces and missing key count. It renders only when Angular is in dev mode.
- `[tvEditable]="'namespace.key'"` annotates an element according to the active mode. In `edit` mode it captures the click (before other handlers such as `routerLink`) and opens the overlay.
- `<tv-edit-overlay />` is the editor dialog. It saves through `TranslationProvider.saveMessage`; if the provider does not implement it, the overlay is read-only.

The built-in dev tools UI labels are currently in French, and the `tv-*` CSS classes are applied for you to style as you like.

## Testing

`transvision/testing` provides an in-memory `FakeTranslationProvider`:

```ts
import { TestBed } from '@angular/core/testing';
import { provideTranslation, TranslationFacade, TranslationProvider } from 'transvision';
import { FakeTranslationProvider } from 'transvision/testing';

const provider = new FakeTranslationProvider();
provider.seed('common', 'en', { save: 'Save' });

TestBed.configureTestingModule({
  providers: [
    provideTranslation({
      defaultLanguage: 'en',
      fallbackLanguage: 'en',
      availableLanguages: ['en'],
      missingKeyStrategy: 'raw-key',
    }),
    { provide: TranslationProvider, useValue: provider },
  ],
});

const t = TestBed.inject(TranslationFacade);
await t.loadNamespace('common');
t.translate('common.save'); // 'Save'
```

`seed(namespace, language, translations)` stores messages, and `saveMessage` writes back to the same in-memory data.

## Compatibility

Angular 21 and later (standalone, signals-based APIs).

## Contributing

See [CONTRIBUTING.md](https://github.com/Ibrahimkrrt/transvision/blob/main/CONTRIBUTING.md). Please also read the [Code of Conduct](https://github.com/Ibrahimkrrt/transvision/blob/main/CODE_OF_CONDUCT.md) and the [Security Policy](https://github.com/Ibrahimkrrt/transvision/blob/main/SECURITY.md).

## Support

Transvision is free and open source. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/ibrahimkrrt) ☕. It keeps the project going.

## License

[Apache-2.0](https://github.com/Ibrahimkrrt/transvision/blob/main/LICENSE)
