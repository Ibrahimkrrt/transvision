---
title: Components and directive
---

# Components and directive

All three are standalone and exported from `transvision`. See [Dev tools](/guide/dev-tools) for the full workflow.

## DevtoolsButtonComponent

Source: `projects/transvision/src/lib/devtools/devtools-button.component.ts:12`.

```ts
@Component({ selector: 'tv-devtools-button' /* ... */ })
class DevtoolsButtonComponent {}
```

Selector `tv-devtools-button`. No inputs or outputs. A floating button that lets you pick an [`I18nMode`](/api/i18n-mode#i18nmode). It reads and sets the mode through [`I18nModeService`](/api/i18n-mode#i18nmodeservice). It checks `isDevMode()`, so it is meant for development builds.

```html
<tv-devtools-button />
```

## TvEditableDirective

Source: `projects/transvision/src/lib/edit/tv-editable.directive.ts:19`.

```ts
@Directive({ selector: '[tvEditable]' })
class TvEditableDirective {
  readonly tvEditable: InputSignal<string>; // required
}
```

| Input        | Type     | Description                                          |
| ------------ | -------- | ---------------------------------------------------- |
| `tvEditable` | `string` | Required. The full translation key, `namespace.key`. |

Behavior by mode:

- Runtime: the element is untouched.
- Inspect: adds class `tv-inspect`, `data-key` and a themed tooltip with the key (shown on hover and keyboard focus). Clicks behave normally.
- Edit: adds class `tv-editable` and `data-key`. A click is captured (default prevented, propagation stopped) and opens the editor.
- QA: checks the message against the current and fallback languages (missing, fallback, placeholder mismatch, plural forms, untranslated). Adds one class per issue (`tv-qa-missing`, `tv-qa-fallback`, `tv-qa-placeholder`, `tv-qa-plural`, `tv-qa-untranslated`), `data-key`, `data-qa-severity` (`error`, `warning` or `info`) and a themed tooltip listing the issues (shown on hover and keyboard focus). Empty or whitespace-only messages count as missing. See [Dev tools](/guide/dev-tools).

```html
<h1 tvEditable="home.title">{{ t.translate('home.title') }}</h1>
```

## EditOverlayComponent

Source: `projects/transvision/src/lib/edit/edit-overlay.component.ts:21`.

```ts
@Component({ selector: 'tv-edit-overlay' /* ... */ })
class EditOverlayComponent {}
```

Selector `tv-edit-overlay`. No inputs or outputs. The editor that opens when you click a `tvEditable` element in edit mode. It shows the message in every available language and saves through [`saveMessage`](/api/translation-facade#savemessage), so your provider needs `saveMessage`; without it the overlay is read-only. Place it once in your root template. It does not check `isDevMode()`, so add it only to builds meant for developers, QA and translators.

```html
<tv-edit-overlay />
```
