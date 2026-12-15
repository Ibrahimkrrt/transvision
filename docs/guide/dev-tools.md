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

| Mode      | Value       | Behavior on elements marked with `tvEditable`                                                                 |
| --------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `Runtime` | `'runtime'` | Untouched (default).                                                                                          |
| `Inspect` | `'inspect'` | Adds the `tv-inspect` class, a `data-key` attribute and a `title` tooltip with the key.                       |
| `QA`      | `'qa'`      | Flags keys with no message in the current language (including keys missing everywhere) with `tv-qa-fallback`. |
| `Edit`    | `'edit'`    | Adds the `tv-editable` class and `data-key`; clicking the element opens the edit overlay.                     |

In QA mode the flagged element also gets `data-key` and a `title` tooltip (in English) that starts with `Fallback` and names the language and the key.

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

The library applies these classes and leaves their look to you:

| Class            | Applied when                                                             |
| ---------------- | ------------------------------------------------------------------------ |
| `tv-inspect`     | Inspect mode, on every `tvEditable` element.                             |
| `tv-qa-fallback` | QA mode, on an element whose key has no message in the current language. |
| `tv-editable`    | Edit mode, on every `tvEditable` element.                                |

Put these rules in your global stylesheet. Component styles are scoped by view encapsulation and will not match elements you annotate from another component unless you use the right selector.

```css
.tv-inspect {
  outline: 1px dashed #3b82f6;
}

.tv-qa-fallback {
  outline: 2px solid #f59e0b;
  background: rgb(245 158 11 / 12%);
}

.tv-editable {
  outline: 1px dashed #10b981;
  cursor: pointer;
}
```

The dev tools panel and the overlay have their own built-in styles (`tv-devtools`, `tv-devtools__*`, `tv-overlay`, `tv-overlay__*`).

## UI labels (currently French)

The built-in UI labels are currently in French. The mode buttons show the English mode names.

| French label                                                                                                   | English gloss                                                             | Where                           |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------- |
| `Mode i18n`                                                                                                    | i18n mode (accessibility label of the mode group)                         | Dev tools button                |
| `Langue`                                                                                                       | Language                                                                  | Dev tools button                |
| `Namespaces`                                                                                                   | Namespaces                                                                | Dev tools button                |
| `Clés manquantes`                                                                                              | Missing keys                                                              | Dev tools button                |
| `Modifier <key>`                                                                                               | Edit `<key>` (accessibility label of the dialog)                          | Edit overlay                    |
| `Aucun fournisseur de traduction inscriptible n'est configuré — les modifications ne seront pas enregistrées.` | No writable translation provider is configured, changes will not be saved | Edit overlay (read-only notice) |
| `Annuler`                                                                                                      | Cancel                                                                    | Edit overlay                    |
| `Enregistrer`                                                                                                  | Save                                                                      | Edit overlay                    |
| `Enregistrement…`                                                                                              | Saving…                                                                   | Edit overlay (while saving)     |
| `Connectez-vous pour enregistrer cette modification.`                                                          | Sign in to save this change                                               | Edit overlay (401 error)        |
| `Échec de l’enregistrement.`                                                                                   | Saving failed                                                             | Edit overlay (other errors)     |

The Inspect and QA tooltips (`title`) are in English. There is no option to change the labels yet.
