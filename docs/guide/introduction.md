---
title: Introduction
---

# Introduction

This page explains what Transvision is, who it is for and what it ships, so you can decide quickly whether it fits your Angular app.

## What it is

Transvision is a signals-first i18n library for Angular. Translations are loaded lazily per namespace, messages support ICU-style plural and interpolation, and a pluggable `TranslationProvider` lets you back it with any source: an HTTP API, static JSON or a CMS. It also ships optional in-app dev tooling: Inspect and QA modes that annotate translated elements, and a live edit overlay that saves a message through your provider.

## Who it is for

Teams building standalone, signals-based Angular apps who want:

- translations split into namespaces that load on demand,
- full control over where messages come from (and where edits are saved),
- a way for developers, QA and translators to inspect and fix messages inside the running app.

## Requirements

Transvision targets Angular 21 and later. The peer dependencies are:

| Package         | Version   |
| --------------- | --------- |
| `@angular/core` | `^21.2.0` |
| `rxjs`          | `~7.8.0`  |

## Features

- **Lazy namespaces.** Messages are addressed as `namespace.key` and loaded per namespace, for the current and fallback languages.
- **Fallback language.** A message missing in the current language resolves through the fallback language.
- **Missing key handling.** Render the raw key or a visible marker, count missing keys and get a callback for each one.
- **Message format.** Interpolation and CLDR plurals through `Intl.PluralRules`, with numbers formatted by `Intl.NumberFormat`. See [Message format](/guide/message-format) for what is not supported.
- **Signals.** The current language is a signal, so templates update when you switch language.
- **Pluggable provider.** Implement `loadNamespace` and, optionally, `saveMessage`.
- **Dev tools.** Inspect, QA and Edit modes, a floating dev tools panel and an edit overlay.
- **Testing helper.** An in-memory `FakeTranslationProvider` in `transvision/testing`.

## Next steps

- Follow [Getting started](/guide/getting-started) to install the library and translate your first message.
- Try the [Playground](/playground) to see Inspect, QA and Edit modes in a running app.
- Browse the [API overview](/api/).
