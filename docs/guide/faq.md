---
title: FAQ
---

# FAQ

Short answers to common questions about missing dev tools, raw keys, server rendering, unsupported syntax and how to contribute.

## Why is the dev tools button not showing?

`<tv-devtools-button />` renders only when Angular is in dev mode. In a production build (`ng build` with the default production configuration) `isDevMode()` is false and the button renders nothing. Also make sure you added `<tv-devtools-button />` to a template and imported it in the component. The `<tv-edit-overlay />` is not needed for the button, only for Edit mode.

## Why do I see the raw key or a marker?

`translate` returns the key (`'raw-key'`) or `⚠ Missing Translation: <key>` (`'marker'`) when neither the current nor the fallback language has the message. The usual causes:

- The namespace has not loaded yet: call `loadNamespace('<namespace>')` and wait for it.
- The provider returned no entry for that key, or an empty object for that language and namespace.
- The key has a typo, or the namespace prefix does not match the namespace you loaded.

Use Inspect and QA modes (see [Dev tools](/guide/dev-tools)) and `missingKeyCount()` to find the gaps. See [Core concepts](/guide/concepts) for the exact resolution order.

## Can I use it with SSR?

Not tested yet. The library has no server specific code and no SSR tests, so we cannot promise it works or document a recommended setup. If you try it, please share what you find in a [GitHub issue](https://github.com/Ibrahimkrrt/transvision/issues).

## Does it support `select` and `selectordinal`?

No. Only interpolation and `plural` are supported. See [Message format](/guide/message-format) for the full list of unsupported syntax.

## Can I translate the dev tools UI?

Not yet. The built-in labels are currently in French. See the label table in [Dev tools](/guide/dev-tools).

## How do I contribute or report a bug?

Open an issue or a pull request on [GitHub](https://github.com/Ibrahimkrrt/transvision). Read [CONTRIBUTING.md](https://github.com/Ibrahimkrrt/transvision/blob/main/CONTRIBUTING.md) and the [Code of Conduct](https://github.com/Ibrahimkrrt/transvision/blob/main/CODE_OF_CONDUCT.md) first. For security issues, follow the [Security Policy](https://github.com/Ibrahimkrrt/transvision/blob/main/SECURITY.md).

## How can I support the project?

Transvision is free and open source. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/ibrahimkrrt). You can also star the repository and share it.
