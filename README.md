# Transvision

[![CI](https://github.com/Ibrahimkrrt/transvision/actions/workflows/ci.yml/badge.svg)](https://github.com/Ibrahimkrrt/transvision/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/transvision)](https://www.npmjs.com/package/transvision) [![license](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](https://github.com/Ibrahimkrrt/transvision/blob/main/LICENSE) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Ibrahimkrrt/transvision/badge)](https://scorecard.dev/viewer/?uri=github.com/Ibrahimkrrt/transvision) [![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-support-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/ibrahimkrrt)

Signals-first i18n for Angular. Translations are loaded lazily per namespace, messages support ICU-style plural and interpolation, and a pluggable `TranslationProvider` lets you back it with any source (HTTP API, static JSON, a CMS). It also ships optional in-app dev tooling: Inspect and QA modes that annotate translated elements, and a live edit overlay for saving a message through your provider.

📖 **Documentation: https://ibrahimkrrt.github.io/transvision/**

▶️ [Try it live in the playground](https://ibrahimkrrt.github.io/transvision/playground)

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
import { provideHttpClient } from '@angular/common/http';
import { provideTranslation, TranslationProvider } from 'transvision';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideTranslation({
      defaultLanguage: 'en',
      fallbackLanguage: 'en',
      availableLanguages: ['en', 'fr'],
      missingKeyStrategy: 'raw-key',
    }),
    { provide: TranslationProvider, useClass: HttpTranslationProvider },
  ],
};
```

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

## Learn more

- [Getting started](https://ibrahimkrrt.github.io/transvision/guide/getting-started)
- [Core concepts](https://ibrahimkrrt.github.io/transvision/guide/concepts)
- [Message format](https://ibrahimkrrt.github.io/transvision/guide/message-format)
- [Providers](https://ibrahimkrrt.github.io/transvision/guide/providers)
- [Dev tools](https://ibrahimkrrt.github.io/transvision/guide/dev-tools)
- [Testing](https://ibrahimkrrt.github.io/transvision/guide/testing)
- [API reference](https://ibrahimkrrt.github.io/transvision/api/)
- [FAQ](https://ibrahimkrrt.github.io/transvision/guide/faq)
- [Playground](https://ibrahimkrrt.github.io/transvision/playground)

## Compatibility

Angular 21 and later (standalone, signals-based APIs).

## Contributing

See [CONTRIBUTING.md](https://github.com/Ibrahimkrrt/transvision/blob/main/CONTRIBUTING.md). Please also read the [Code of Conduct](https://github.com/Ibrahimkrrt/transvision/blob/main/CODE_OF_CONDUCT.md) and the [Security Policy](https://github.com/Ibrahimkrrt/transvision/blob/main/SECURITY.md).

## Support

Transvision is free and open source. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/ibrahimkrrt) ☕. It keeps the project going.

## License

[Apache-2.0](https://github.com/Ibrahimkrrt/transvision/blob/main/LICENSE)
