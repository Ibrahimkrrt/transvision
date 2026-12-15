---
title: TranslationFacade
---

# TranslationFacade

The service you inject to translate and to manage languages and namespaces. Provided in root. Source: `projects/transvision/src/lib/translation-facade.ts:17`.

```ts
import { TranslationFacade } from 'transvision';

const t = inject(TranslationFacade);
```

Keys always have the form `namespace.key`. The namespace is everything before the first dot, the rest is the message key. Behavior details are in [Concepts](/guide/concepts) and [Message format](/guide/message-format).

## translate

Source: line 26.

```ts
translate(key: string, params?: Record<string, unknown>): string
```

| Name     | Type                      | Description                                   |
| -------- | ------------------------- | --------------------------------------------- |
| `key`    | `string`                  | A key in `namespace.key` form.                |
| `params` | `Record<string, unknown>` | Optional values for placeholders and plurals. |

Returns the formatted message for the current language, else for the fallback language. If neither has it, returns the key or `⚠ Missing Translation: <key>`, depending on `missingKeyStrategy`.

Notes:

- Throws if the key has no namespace (no dot).
- Throws if a plural lacks the `other` branch.
- A missing key is recorded and reported through `onMissingKey` only once its namespace has loaded for the current or the fallback language.

```ts
t.translate('common.greeting', { name: 'Ada' });
```

## loadNamespace

Source: line 94.

```ts
async loadNamespace(namespace: string): Promise<void>
```

| Name        | Type     | Description            |
| ----------- | -------- | ---------------------- |
| `namespace` | `string` | The namespace to load. |

Returns a `Promise<void>` that resolves when the namespace is loaded for the current language and the fallback language.

```ts
await t.loadNamespace('home');
```

## loadNamespaceForAllLanguages

Source: line 101.

```ts
async loadNamespaceForAllLanguages(namespace: string): Promise<void>
```

| Name        | Type     | Description            |
| ----------- | -------- | ---------------------- |
| `namespace` | `string` | The namespace to load. |

Returns a `Promise<void>` that resolves when the namespace is loaded for every language in `availableLanguages`. The edit overlay uses it.

```ts
await t.loadNamespaceForAllLanguages('home');
```

## loadedNamespaces

Source: line 74.

```ts
loadedNamespaces(): string[]
```

Returns the names of the namespaces loaded for the current language.

## missingKeyCount

Source: line 78.

```ts
missingKeyCount(): number
```

Returns how many missing keys have been recorded for the current language.

## setLanguage

Source: line 82.

```ts
setLanguage(language: string): void
```

| Name       | Type     | Description                |
| ---------- | -------- | -------------------------- |
| `language` | `string` | The language to switch to. |

Returns `void`. Updates the signal returned by `currentLanguage()`.

```ts
t.setLanguage('fr');
```

## currentLanguage

Source: line 86.

```ts
currentLanguage(): Signal<string>
```

Returns a signal holding the active language. Read it by calling it, for example `t.currentLanguage()()`.

## availableLanguages

Source: line 90.

```ts
availableLanguages(): readonly string[]
```

Returns `availableLanguages` from your [`TranslationConfig`](/api/provide-translation#translationconfig).

## rawMessage

Source: line 117.

```ts
rawMessage(key: string, language: string): string | undefined
```

| Name       | Type     | Description                    |
| ---------- | -------- | ------------------------------ |
| `key`      | `string` | A key in `namespace.key` form. |
| `language` | `string` | The language to read.          |

Returns the unformatted message as loaded, or `undefined` if it is not loaded for that language. It does not fall back. Throws if the key has no namespace.

## canSaveMessages

Source: line 122.

```ts
canSaveMessages(): boolean
```

Returns `true` if your [`TranslationProvider`](/api/translation-provider) implements `saveMessage`.

## saveMessage

Source: line 126.

```ts
saveMessage(key: string, language: string, value: string): Observable<void>
```

| Name       | Type     | Description                    |
| ---------- | -------- | ------------------------------ |
| `key`      | `string` | A key in `namespace.key` form. |
| `language` | `string` | The language to write.         |
| `value`    | `string` | The new message text.          |

Returns an `Observable<void>` from the provider. When it emits, the new value is merged into the loaded messages. Check `canSaveMessages()` first. Throws if the key has no namespace.

```ts
if (t.canSaveMessages()) {
  t.saveMessage('home.title', 'fr', 'Bienvenue').subscribe();
}
```
