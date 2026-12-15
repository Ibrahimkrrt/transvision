---
title: Providers
---

# Providers

This page explains the `TranslationProvider` contract and gives three recipes (HTTP JSON files, static imports and a REST or CMS backend) that you can adapt.

## The contract

```ts
export abstract class TranslationProvider {
  abstract loadNamespace(namespace: string, language: string): Observable<Record<string, string>>;
  saveMessage?(namespace: string, language: string, key: string, value: string): Observable<void>;
}
```

- `loadNamespace` is required. It returns a flat object of message keys to message strings. Transvision takes the first emission, so return an observable that emits once and completes (an `HttpClient` call or `of(...)`).
- `saveMessage` is optional. A provider that does not implement it is read-only: `TranslationFacade.canSaveMessages()` returns `false` and the edit overlay shows a notice and disables saving.
- Results are cached per language and namespace, and a successful `saveMessage` updates that cache.

Bind your implementation to the `TranslationProvider` token next to `provideTranslation`:

```ts
{ provide: TranslationProvider, useClass: MyProvider }
```

::: info
The recipes below are examples to adapt, not part of the library.
:::

## Recipe: HTTP JSON files

Serve files from `public/i18n/<lang>/<ns>.json` (for example `public/i18n/fr/cart.json`) and fetch them:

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

Remember `provideHttpClient()` in your app config. If your app is served under a base path, adjust the URL accordingly.

## Recipe: static imports

Bundle messages with your code and return them with `of()`:

```ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { TranslationProvider } from 'transvision';

const messages: Record<string, Record<string, Record<string, string>>> = {
  en: { home: { title: 'Welcome' } },
  fr: { home: { title: 'Bienvenue' } },
};

@Injectable()
export class StaticTranslationProvider extends TranslationProvider {
  loadNamespace(namespace: string, language: string): Observable<Record<string, string>> {
    return of(messages[language]?.[namespace] ?? {});
  }
}
```

For lazy bundles you could use dynamic `import()` and wrap it with `from()`.

## Recipe: REST or CMS backend with saving

Implement `saveMessage` to enable live editing through the [edit overlay](/guide/dev-tools). The endpoints here are placeholders for your own API:

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { TranslationProvider } from 'transvision';

@Injectable()
export class ApiTranslationProvider extends TranslationProvider {
  private readonly http = inject(HttpClient);

  loadNamespace(namespace: string, language: string): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>(`/api/translations/${language}/${namespace}`);
  }

  override saveMessage(
    namespace: string,
    language: string,
    key: string,
    value: string,
  ): Observable<void> {
    return this.http
      .put(`/api/translations/${language}/${namespace}/${encodeURIComponent(key)}`, { value })
      .pipe(map(() => undefined));
  }
}
```

If the save request fails, the overlay shows an error. A failure with an HTTP-style `status` of `401` shows a message asking the user to sign in. Any other failure shows a generic one (both texts are currently in French, see [Dev tools](/guide/dev-tools)).

## Testing provider

For unit tests use the in-memory `FakeTranslationProvider`. See [Testing](/guide/testing).
