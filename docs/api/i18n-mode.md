---
title: I18nModeService and I18nMode
---

# I18nModeService and I18nMode

## I18nMode

Source: `projects/transvision/src/lib/models/i18n-mode.ts:1`.

```ts
enum I18nMode {
  Runtime = 'runtime',
  Inspect = 'inspect',
  Edit = 'edit',
  QA = 'qa',
}
```

| Member    | Value       | Meaning                                                          |
| --------- | ----------- | ---------------------------------------------------------------- |
| `Runtime` | `'runtime'` | Normal behavior. Elements are untouched.                         |
| `Inspect` | `'inspect'` | Read-only: shows keys on `tvEditable` elements.                  |
| `Edit`    | `'edit'`    | Clicking a `tvEditable` element opens the editor.                |
| `QA`      | `'qa'`      | Flags elements whose key has no message in the current language. |

See [Dev tools](/guide/dev-tools) for what each mode does.

## I18nModeService

Source: `projects/transvision/src/lib/mode/i18n-mode.service.ts:5`. Provided in root.

```ts
class I18nModeService {
  readonly mode: Signal<I18nMode>;
  setMode(mode: I18nMode): void;
}
```

The source declares `mode` as `this.modeSignal.asReadonly()`, so its type is a read-only signal of `I18nMode`. The initial value is `I18nMode.Runtime`.

### setMode

| Name   | Type                    | Description            |
| ------ | ----------------------- | ---------------------- |
| `mode` | [`I18nMode`](#i18nmode) | The mode to switch to. |

Returns `void`.

### Example

```ts
import { Component, inject } from '@angular/core';
import { I18nMode, I18nModeService } from 'transvision';

@Component({
  selector: 'app-mode-toggle',
  template: `<button (click)="enableEdit()">Edit ({{ modes.mode() }})</button>`,
})
export class ModeToggle {
  protected readonly modes = inject(I18nModeService);

  enableEdit(): void {
    this.modes.setMode(I18nMode.Edit);
  }
}
```
