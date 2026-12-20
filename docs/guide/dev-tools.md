---
title: Dev tools
---

# Dev tools

This page covers the optional in-app tooling: the four `I18nMode` values, the `tvEditable` directive, the floating dev tools button, the edit overlay and the CSS classes you can style.

## Modes

`I18nModeService` holds the current `I18nMode` as a signal. Read it with `mode()` and change it with `setMode(mode)`.

```ts
import { inject } from '@angular/core';
import { I18nMode, I18nModeService } from 'transvision';

const modeService = inject(I18nModeService);
modeService.setMode(I18nMode.Inspect);
modeService.mode(); // 'inspect'
```

| Mode      | Value       | Behavior on elements marked with `tvEditable`                                                                        |
| --------- | ----------- | -------------------------------------------------------------------------------------------------------------------- |
| `Runtime` | `'runtime'` | Untouched (default).                                                                                                 |
| `Inspect` | `'inspect'` | Adds the `tv-inspect` class, a `data-key` attribute and a themed tooltip with the key.                               |
| `QA`      | `'qa'`      | Flags translation issues on `tvEditable` elements: missing, fallback, placeholder, plural and untranslated messages. |
| `Edit`    | `'edit'`    | Adds the `tv-editable` class and `data-key`; clicking the element opens the edit overlay.                            |

In QA mode every `tvEditable` element is checked against the current language and the fallback language. A flagged element gets `data-key`, one `tv-qa-*` class per issue, `data-qa-severity` (the most severe issue: `error`, `warning` or `info`) and a themed tooltip (in English) that shows the key once and lists every issue. The tooltip appears on hover and keyboard focus, uses the theme CSS variables and closes on Escape or scroll. The checks re-run on their own when you switch language, a namespace finishes loading or you save in the edit overlay.

In QA mode the dev tools panel also shows an Issues section. It has one chip per issue type found on the page (for example `1 Placeholders`, `2 Fallback`), coloured by severity, and a scrollable list of every flagged element in document order with its key and top issue (`+N` when it has more). Click an entry, or press Next issue to step through them and wrap around, and the page scrolls the element to the centre, outlines it briefly and shows its tooltip. The panel stays open so you can keep pressing Next issue, and the current entry is marked in the list. With no issues the section reads "No issues on this page."

An empty or whitespace-only message counts as missing everywhere: the page falls back to the fallback language and QA flags it.

| Check        | Flags when                                                                                                                                                                         | Severity | Class                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------- |
| Missing      | No text in the current language or the fallback language.                                                                                                                          | error    | `tv-qa-missing`      |
| Fallback     | No text in the current language, but the fallback has text.                                                                                                                        | warning  | `tv-qa-fallback`     |
| Placeholders | Both have text but their arguments differ (`{name}`, or `count` in a plural), so one is missing or extra.                                                                          | error    | `tv-qa-placeholder`  |
| Plural forms | The message has a plural block without a category the language uses for whole numbers (for example Polish `few` and `many`). Skipped for language codes the browser does not know. | warning  | `tv-qa-plural`       |
| Untranslated | Both have text and the text is identical, ignoring surrounding whitespace.                                                                                                         | info     | `tv-qa-untranslated` |

When the current language is the fallback language, only Missing can apply.

## Wiring

```ts
import { Component, inject } from '@angular/core';
import {
  DevtoolsButtonComponent,
  EditOverlayComponent,
  TvEditableDirective,
  TranslationFacade,
} from 'transvision';

@Component({
  selector: 'app-root',
  imports: [DevtoolsButtonComponent, EditOverlayComponent, TvEditableDirective],
  template: `
    <h1 [tvEditable]="'cart.title'">{{ t.translate('cart.title') }}</h1>
    <tv-devtools-button />
    <tv-edit-overlay />
  `,
})
export class AppComponent {
  protected readonly t = inject(TranslationFacade);
}
```

### `tvEditable`

`[tvEditable]="'namespace.key'"` annotates an element according to the active mode (see the table above). In `edit` mode it captures the click in the capture phase of the document, so it runs before other click handlers on the element such as `routerLink`, then prevents the default action and opens the overlay. In the other modes clicks behave normally.

### `<tv-devtools-button />`

A floating button that expands into a panel to switch modes and see the current language, the loaded namespaces and the missing key count. It renders only when Angular is in dev mode (`isDevMode()` is true), so a production build shows nothing.

### `<tv-edit-overlay />`

The editor dialog. It shows one text area per language in `availableLanguages`, loads every language's value for the key, and saves the changed values through `TranslationProvider.saveMessage`. If the provider does not implement `saveMessage`, the overlay is read-only: it shows a notice and the save button is disabled. Pressing Escape or clicking the backdrop closes it.

::: tip Keep the tools out of production
The dev tools button hides itself outside dev mode, but `tvEditable` and `<tv-edit-overlay />` do not check for it. Only add the overlay (and switch modes) in builds meant for developers, QA and translators, for example behind an environment flag. Never point the edit overlay at a provider that accepts anonymous writes.
:::

## Styling with `tv-*` classes

The library ships default "proof marks", so switching modes shows something right away. `tvEditable` injects one `<style id="tv-mode-styles">` into `document.head` the first time it is created. You do not need to add any CSS.

| Class                                                                      | Applied when                                                          | Default mark                                                                                                                       |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `tv-inspect`                                                               | Inspect mode, on every `tvEditable` element.                          | Dashed blue outline.                                                                                                               |
| `tv-editable`                                                              | Edit mode, on every `tvEditable` element.                             | Solid magenta outline.                                                                                                             |
| `tv-qa-fallback`                                                           | QA mode, on an element whose key has no text in the current language. | Wavy amber underline, like a spell checker.                                                                                        |
| `tv-qa-missing`, `tv-qa-placeholder`, `tv-qa-plural`, `tv-qa-untranslated` | QA mode, one per issue found on the element.                          | Red wavy underline for errors (missing, placeholder), amber for warnings (fallback, plural), muted dotted for info (untranslated). |

QA elements also get `data-qa-severity` set to `error`, `warning` or `info`, which you can target in your own CSS.

The colours come from CSS custom properties:

| Variable        | Default   | Used for                               |
| --------------- | --------- | -------------------------------------- |
| `--tv-inspect`  | `#3d7ff5` | Inspect outline                        |
| `--tv-edit`     | `#c2389a` | Edit outline and the save button       |
| `--tv-qa`       | `#e8a317` | QA warning underline and missing count |
| `--tv-qa-error` | `#e5484d` | QA error underline and tooltip         |
| `--tv-qa-info`  | `#9aa3b8` | QA info underline and tooltip          |
| `--tv-surface`  | `#1b1f2a` | Panel and dialog background            |
| `--tv-raised`   | `#252a38` | Selected mode and inputs               |
| `--tv-line`     | `#343b4d` | Borders and dividers                   |
| `--tv-text`     | `#eef0f5` | Main text                              |
| `--tv-muted`    | `#9aa3b8` | Secondary text                         |

To change them, set the variables on `:root`:

```css
:root {
  --tv-inspect: #0ea5e9;
  --tv-qa: #f97316;
}
```

Or write your own rule. Every default selector is wrapped in `:where()`, so it has zero specificity and any rule of yours wins, wherever it sits in the cascade:

```css
.tv-inspect {
  outline: 1px dotted hotpink;
}
```

If your app uses a Content Security Policy with a nonce, provide it through Angular's `CSP_NONCE` token and the injected style element gets the same nonce.

```ts
providers: [{ provide: CSP_NONCE, useValue: 'your-nonce' }];
```

The dev tools panel doubles as the legend: each mode button shows a swatch of its mark, and a hint line explains the active mode. The panel and the overlay have their own built-in styles (`tv-devtools`, `tv-devtools__*`, `tv-overlay`, `tv-overlay__*`).

## UI labels

The built-in UI labels are in English. There is no option to change them yet.

| Label                                                                           | Where                           |
| ------------------------------------------------------------------------------- | ------------------------------- |
| `Transvision dev tools`, `Mode`, `Language`, `Namespaces`, `Missing keys`       | Dev tools button                |
| `Runtime`, `Inspect`, `Edit`, `QA`                                              | Mode buttons                    |
| `Edit <key>` (accessibility label of the dialog)                                | Edit overlay                    |
| `No writable translation provider is configured, so changes will not be saved.` | Edit overlay (read-only notice) |
| `Cancel`, `Save`, `Saving…`                                                     | Edit overlay                    |
| `Sign in to save this change.`                                                  | Edit overlay (401 error)        |
| `Saving failed.`                                                                | Edit overlay (other errors)     |

The Inspect and QA tooltip labels are in English. There is no option to change the labels yet.
