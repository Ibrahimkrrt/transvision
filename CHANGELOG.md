# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

- Empty or whitespace-only translations now count as missing: the page falls back and QA flags them.
- QA mode flags missing, fallback, placeholder mismatch, plural form and untranslated messages.
- Inspect and QA modes show a themed tooltip instead of the native browser tooltip.
- The dev tools panel lists QA issues on the page with counts and Next issue navigation.
- Edit overlay textareas no longer overflow the modal.
- Docs playground is now hosted with the docs site instead of a StackBlitz embed, so it loads in every browser.
- New demo app in the workspace (`npm start`) that runs against the library source, available in English, French, Spanish, Japanese, Chinese and Polish.

## [0.1.1] - 2026-12-16

- Documentation site and StackBlitz playground.
- Default styles for Inspect, Edit and QA modes, customisable with CSS variables.
- Redesigned dev tools panel with English labels and a legend for each mode.
- Edit overlay text in English.

## [0.1.0] - 2026-12-15

- Initial public release.

[Unreleased]: https://github.com/Ibrahimkrrt/transvision/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/Ibrahimkrrt/transvision/releases/tag/v0.1.1
[0.1.0]: https://github.com/Ibrahimkrrt/transvision/releases/tag/v0.1.0
