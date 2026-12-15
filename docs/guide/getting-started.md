---
title: Getting started
---

# Getting started

In this page you install Transvision, write an HTTP JSON provider, register it, translate in a component, load a namespace and switch language.

## Install

```bash
npm install transvision
```

Peer dependencies: `@angular/core` `^21.2.0` and `rxjs` `~7.8.0`.

## 1. Write a provider

A provider tells Transvision where messages come from. `loadNamespace` is required. This one reads JSON files served by your app, for example `public/i18n/en/cart.json`:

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

An example `public/i18n/en/cart.json`:

```json
{
  "title": "Your cart",
  "items": "{count, plural, one {# item} other {# items}}"
}
```

::: tip
The provider is not limited to HTTP. See [Providers](/guide/providers) for static imports and a backend that can also save messages.
:::

## 2. Register Transvision

Add `provideTranslation` and bind your provider to the `TranslationProvider` token. Because the provider above uses `HttpClient`, also add `provideHttpClient()`.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideTranslation, TranslationProvider } from 'transvision';
import { HttpTranslationProvider } from './http-translation-provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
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

`onMissingKey` is optional. See [Core concepts](/guide/concepts) for what `missingKeyStrategy` does.

## 3. Translate in a component

Inject `TranslationFacade`, load the namespace and call `translate`. Keys are always `namespace.key`.

```ts
import { Component, inject, OnInit } from '@angular/core';
import { TranslationFacade } from 'transvision';

@Component({
  selector: 'app-cart',
  template: `
    <h1>{{ t.translate('cart.title') }}</h1>
    <p>{{ t.translate('cart.items', { count: 3 }) }}</p>
  `,
})
export class CartComponent implements OnInit {
  protected readonly t = inject(TranslationFacade);

  ngOnInit(): void {
    void this.t.loadNamespace('cart'); // loads the current and fallback languages
  }
}
```

Until the namespace has loaded, `translate` returns the raw key or the marker (depending on `missingKeyStrategy`). Once the data lands, the template renders the message.

## 4. Switch language

`setLanguage` changes the current language. `currentLanguage()` returns a `Signal<string>`, so note the double call in a template:

```ts
import { Component, inject } from '@angular/core';
import { TranslationFacade } from 'transvision';

@Component({
  selector: 'app-language-switcher',
  template: `
    @for (lang of t.availableLanguages(); track lang) {
      <button type="button" [disabled]="lang === t.currentLanguage()()" (click)="switchTo(lang)">
        {{ lang }}
      </button>
    }
  `,
})
export class LanguageSwitcherComponent {
  protected readonly t = inject(TranslationFacade);

  protected async switchTo(lang: string): Promise<void> {
    this.t.setLanguage(lang);
    await this.t.loadNamespace('cart'); // load the new current language
  }
}
```

`setLanguage` does not load anything by itself. Load the namespaces you need after switching (loaded data is cached, so repeating the call is cheap).

## Try it live

The [Playground](/playground) runs a small app built the same way, with an in-memory provider instead of HTTP.

## Next

- [Core concepts](/guide/concepts)
- [Message format](/guide/message-format)
- [Dev tools](/guide/dev-tools)
