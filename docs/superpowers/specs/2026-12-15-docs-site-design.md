# Transvision documentation site: design

Date: 2026-12-15. Status: approved by the maintainer on 2026-12-15.

## Intent

Transvision 0.1.0 is on npm, but a developer who finds it only gets a single README page. The goal is a real documentation site that takes someone from "what is this?" to a working Angular setup without reading the source, and that shows off the in-app dev tools (Inspect, QA, Edit modes), which are the library's most distinctive feature and hard to convey in text.

## Goals

- A public docs site at `https://ibrahimkrrt.github.io/transvision/`, linked from the npm page (`homepage` field) and the README.
- A guided path: install, first provider, first translated component, in a few minutes.
- Conceptual docs that explain behavior the README only states: namespaces, fallback, missing keys, the message format and its limits.
- Recipes for common providers (HTTP JSON files, static imports, a CMS or REST backend with save support).
- A live, clickable playground embedded in the site so readers can try Inspect, QA and Edit modes.
- A complete API reference for every public export.
- Docs live in the repo, change through pull requests, and build in CI so they cannot silently break.

## Non-goals

- Documenting `transvision-core` (unpublished work on a local branch).
- Versioned docs (one version, tracking `main`, is enough at 0.x).
- A custom domain, analytics, or i18n of the docs themselves.
- Changing library behavior. If writing docs exposes a bug, note it as an issue, do not fix it in this work.

## Anti-goals

- Docs that describe features the code does not have. Every statement must be checked against `projects/transvision/src`.
- A playground that rots: if it stops building against the published package, CI must fail.

## Constraints

- `main` is protected: all changes land through a squash-merged pull request with passing `build` and `conventional-title` checks.
- Actions in workflows are pinned to commit SHAs with a version comment (repo convention).
- Prettier runs over the whole repo in CI (`npm run format:check`).
- The library targets Angular 21.2+, Node 22 in CI.
- The dev tools UI labels are currently in French; the docs say so rather than hide it.
- The dev tools button renders only in Angular dev mode, so the playground must run in dev mode (StackBlitz `ng serve` does).

## Approaches considered

1. **VitePress site plus embedded StackBlitz playground (chosen).** Markdown pages, fast static build, built-in local search, simple GitHub Pages deploy. The live demo is a small real Angular app in the repo, opened by StackBlitz directly from GitHub. Easy to maintain; demo stays in sync with the repo.
2. **Docs site built in Angular that uses Transvision itself.** Readers could turn on Edit mode on the docs. Strong showcase, but much more to build and maintain, and content authoring is harder than Markdown.
3. **Docusaurus.** Comparable to VitePress but heavier (React) with no advantage here.

The maintainer chose approach 1.

## Decisions

- **Location:** VitePress source in `docs/`. `docs/superpowers/**` is excluded from the site (`srcExclude`). Site `base` is `/transvision/`.
- **Tooling:** `vitepress` as a root devDependency; root scripts `docs:dev`, `docs:build`, `docs:preview`. Build output at `docs/.vitepress/dist` (gitignored), plus `docs/.vitepress/cache` gitignored.
- **Deploy:** new workflow `.github/workflows/docs.yml`. On pull requests: build the site and the playground. On push to `main`: build and deploy to GitHub Pages via the official Pages actions (`configure-pages`, `upload-pages-artifact`, `deploy-pages`), pinned to SHAs. Pages source set to "GitHub Actions" in repo settings.
- **Playground:** `examples/playground/`, a minimal standalone Angular 21 app with its own `package.json` that depends on `transvision` from npm (`^0.1.0`). It has `en` and `fr` translations for two namespaces, an in-memory provider that implements `saveMessage` so Edit mode works, a language switcher, a plural example, `tvEditable` on visible text, `<tv-devtools-button />` and `<tv-edit-overlay />`. Embedded in the site with a StackBlitz iframe pointing at `https://stackblitz.com/github/Ibrahimkrrt/transvision/tree/main/examples/playground?embed=1&file=src/app/app.component.ts`, plus an "Open in StackBlitz" link. The docs workflow runs `npm ci && npm run build` in `examples/playground` so it cannot rot. The playground is excluded from the root Prettier run only if its generated files conflict; its own source follows the repo Prettier config.
- **API reference:** hand-written, one page per export group, derived from `projects/transvision/src/public-api.ts` and the source. No TypeDoc.
- **Search:** VitePress local search.
- **Site map:**
  - Home (hero, feature cards, install snippet, link to playground)
  - Guide: Introduction, Getting started, Core concepts (namespaces and keys, languages and fallback, missing keys, loading), Message format, Providers (writing a provider, recipes: HTTP JSON, static imports, REST/CMS with save), Dev tools (modes, `tvEditable`, edit overlay, styling the `tv-*` classes), Testing (`transvision/testing`), FAQ and troubleshooting
  - Playground (embed)
  - API reference: `provideTranslation` and `TranslationConfig`, `TranslationFacade`, `TranslationProvider`, `I18nModeService` and `I18nMode`, components and directive, `transvision/testing`
  - Nav links: GitHub, npm, Buy Me a Coffee; footer with Apache-2.0 license
- **README:** keep it as a landing page: pitch, install, a short quick start, links into the docs. Long sections move to the site. Relative links stay absolute (npm).
- **Package metadata:** `homepage` in `projects/transvision/package.json` becomes the docs URL; repo `homepage` setting likewise.
- **Release:** after the site is live, bump to `0.1.1`, update CHANGELOG, merge, and create GitHub release `v0.1.1`. This also verifies npm trusted publishing end to end.

## Clarifications (from the builder check)

- **Source of truth:** the library source on `main` is identical to the published 0.1.0 (`git diff v0.1.0 main -- projects/transvision/src` is empty). Docs describe 0.1.0 and are verified against `projects/transvision/src`.
- **Playground in CI (author's call):** the docs workflow builds the library, then installs the local `dist/transvision` into the playground (without saving it) and builds the playground. A library change in a PR that breaks the playground therefore fails CI. StackBlitz and the committed `package.json` keep using the npm version.
- **StackBlitz (author's call):** the embed `file=` points at whatever the root component file is actually named (Angular 21 scaffolds `src/app/app.ts`). The builder verifies the embed loads and the dev tools button renders. If StackBlitz cannot run it, the Playground page keeps an "Open in StackBlitz" link plus a screenshot of the dev tools, and the gap is reported.
- **GitHub Pages setup:** the coordinator sets the Pages source to "GitHub Actions" via the API before the first deploy; the builder can assume it is done.
- **French labels:** the Dev tools page lists the actual labels from `devtools-button.component.html` and `edit-overlay.component.html` with an English gloss, and notes they are French in 0.1.x.
- **Release:** the 0.1.1 bump, CHANGELOG entry and GitHub release are a separate follow-up pull request after the site is live, not part of this one. The `homepage` change is included in this PR and reaches npm with 0.1.1.

## Left to the builder

- Page wording, examples and ordering within each page, provided every claim matches the source.
- VitePress theme tweaks (brand color, logo text), kept light.
- Exact playground translations and layout.
