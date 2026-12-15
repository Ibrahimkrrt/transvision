---
title: TranslationProvider
---

# TranslationProvider

The abstract class you extend to supply messages from any source (HTTP, files, a CMS). Source: `projects/transvision/src/lib/models/translation-provider.ts:3`.

```ts
abstract class TranslationProvider {
  abstract loadNamespace(namespace: string, language: string): Observable<Record<string, string>>;
  saveMessage?(namespace: string, language: string, key: string, value: string): Observable<void>;
}
```

## loadNamespace

Required. Loads every message of one namespace in one language.

| Name        | Type     | Description                 |
| ----------- | -------- | --------------------------- |
| `namespace` | `string` | The namespace to load.      |
| `language`  | `string` | The language to load it in. |

Returns `Observable<Record<string, string>>`: message keys (without the namespace prefix) mapped to message strings. The facade reads the first emission.

## saveMessage

Optional. Implement it only if your backend can write. Without it, the edit overlay cannot save (see [`canSaveMessages`](/api/translation-facade#cansavemessages)).

| Name        | Type     | Description                             |
| ----------- | -------- | --------------------------------------- |
| `namespace` | `string` | The namespace of the message.           |
| `language`  | `string` | The language being edited.              |
| `key`       | `string` | The message key, without the namespace. |
| `value`     | `string` | The new message text.                   |

Returns `Observable<void>` that completes when the write succeeds.

## Example

```ts
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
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

Registering the provider and a full backend example are in [Providers](/guide/providers).
