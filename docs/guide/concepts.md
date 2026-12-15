---
title: Core concepts
---

# Core concepts

This page covers how keys, namespaces, fallback, missing keys and language switching behave, so you can predict what `translate` returns.

## Keys and namespaces

Every key has the form `namespace.key`. The namespace is everything before the first dot, and the rest (which may itself contain dots) is the message key within that namespace.

```ts
t.translate('cart.title'); // namespace "cart", key "title"
t.translate('cart.items.empty'); // namespace "cart", key "items.empty"
```

A key without a dot throws:

```
Translation key must be in "namespace.key" form, got: title
```

## Lazy namespaces

Nothing is loaded until you ask. `loadNamespace(namespace)` returns a `Promise<void>` and loads the namespace for the current language and the fallback language (once each, even if they are the same).

```ts
await t.loadNamespace('cart');
```

Requests are cached per language and namespace, so calling it again does not hit your provider again. `loadedNamespaces()` lists the namespaces loaded for the current language.

`loadNamespaceForAllLanguages(namespace)` loads every language in `availableLanguages`. The edit overlay uses it so that each language shows its real value.

## Fallback resolution

`translate` resolves a key in this order:

1. The current language.
2. The `fallbackLanguage`.
3. The missing key strategy (below).

A message found in the fallback language is formatted with the fallback language's rules (for plurals and numbers).

## Missing keys

When neither language has the key, `missingKeyStrategy` decides what `translate` returns:

| `missingKeyStrategy` | Result                                                  |
| -------------------- | ------------------------------------------------------- |
| `'raw-key'`          | The key itself, for example `cart.title`.               |
| `'marker'`           | `⚠ Missing Translation: <key>`, with the key filled in. |

For example, with `'marker'`, `t.translate('cart.title')` returns `⚠ Missing Translation: cart.title`.

### Counting and reporting

`onMissingKey(key, language)` and `missingKeyCount()` only react to a genuine gap: the key is missing even though the namespace has already been loaded for the current or the fallback language. A namespace that has not finished loading is not counted, so you do not get warnings on first paint.

- `onMissingKey` is called once per key and language, not on every render. It runs in a microtask, so it is safe to use even though `translate` is called from templates.
- `missingKeyCount()` returns the number of distinct missing keys recorded for the current language.

## Language switching and signals

`currentLanguage()` returns a `Signal<string>`, so read it with a second call in a template: `t.currentLanguage()()`. `availableLanguages()` returns the list from your config.

```ts
t.setLanguage('fr');
```

`translate` reads signals internally, so a template that calls it re-renders when the language or the loaded messages change. `setLanguage` only changes the current language: load the namespaces you need for it with `loadNamespace`.

## Facade reference

| Method                                    | Purpose                                             |
| ----------------------------------------- | --------------------------------------------------- |
| `translate(key, params?)`                 | Resolve and format a message.                       |
| `loadNamespace(namespace)`                | Load for the current and fallback languages.        |
| `loadNamespaceForAllLanguages(namespace)` | Load for every available language.                  |
| `setLanguage(language)`                   | Change the current language.                        |
| `currentLanguage()`                       | `Signal<string>` of the current language.           |
| `availableLanguages()`                    | Languages from the config.                          |
| `loadedNamespaces()`                      | Namespaces loaded for the current language.         |
| `missingKeyCount()`                       | Distinct missing keys for the current language.     |
| `rawMessage(key, language)`               | The unformatted message, or `undefined`.            |
| `canSaveMessages()`                       | Whether the provider implements `saveMessage`.      |
| `saveMessage(key, language, value)`       | Save through the provider, returns an `Observable`. |

See the [TranslationFacade reference](/api/translation-facade) for more.
