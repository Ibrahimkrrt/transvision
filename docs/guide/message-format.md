---
title: Message format
---

# Message format

This page describes the message syntax Transvision understands (interpolation, plural and nesting) and, just as important, what it does not support.

## Interpolation

Use `{name}` and pass parameters as the second argument of `translate`:

```ts
// 'home.greeting' = 'Hello {name}'
t.translate('home.greeting', { name: 'Ada' }); // 'Hello Ada'
```

A parameter that is missing (or `null` or `undefined`) renders as an empty string:

```ts
t.translate('home.greeting'); // 'Hello '
```

## Plural

```
{count, plural, one {# item} other {# items}}
```

- The category label (`zero`, `one`, `two`, `few`, `many`, `other`) is chosen by `Intl.PluralRules` for the active language, so the labels a language needs follow CLDR.
- `other` is required. If the chosen category has no clause, `other` is used. If neither exists, `translate` throws.
- Inside a clause, `#` is replaced by the count formatted with `Intl.NumberFormat` for the active language, so `1234` renders as `1,234` in English.

```ts
// 'cart.items' = '{count, plural, one {# item} other {# items}}'
t.translate('cart.items', { count: 1 }); // '1 item'
t.translate('cart.items', { count: 1234 }); // '1,234 items'
```

## Nesting

Placeholders can be nested inside plural clauses:

```
{count, plural, one {{name} has # item} other {{name} has # items}}
```

```ts
t.translate('cart.summary', { name: 'Ada', count: 2 }); // 'Ada has 2 items'
```

## Errors

Malformed messages throw rather than render something wrong: an unmatched `{`, malformed plural clauses, or a plural without an `other` clause.

## Not supported

- `select`
- `selectordinal`
- Exact matches such as `=0`
- Number, date and time argument formats
- Escaping of literal braces

An unsupported argument such as `{g, select, ...}` or `{n, number}` does not throw. It is looked up as a parameter name and renders as an empty string.

::: warning
Because literal braces cannot be escaped, a `{` in a message is always parsed as a placeholder.
:::
