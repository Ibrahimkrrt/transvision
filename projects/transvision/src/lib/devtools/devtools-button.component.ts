import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from '../mode/i18n-mode.service';
import { TranslationFacade } from '../translation-facade';

const MODE_LABELS: Record<I18nMode, string> = {
  [I18nMode.Runtime]: 'Runtime',
  [I18nMode.Inspect]: 'Inspect',
  [I18nMode.Edit]: 'Edit',
  [I18nMode.QA]: 'QA',
};

@Component({
  selector: 'tv-devtools-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './devtools-button.component.html',
  styleUrl: './devtools-button.component.scss',
})
export class DevtoolsButtonComponent {
  protected readonly isDevMode = isDevMode;
  protected readonly modes = Object.values(I18nMode);
  protected readonly labels = MODE_LABELS;
  protected readonly runtimeMode = I18nMode.Runtime;
  protected readonly modeService = inject(I18nModeService);
  protected readonly t = inject(TranslationFacade);
  protected readonly expanded = signal(false);
  private readonly toggle = viewChild<ElementRef<HTMLButtonElement>>('toggle');

  protected readonly hint = computed(() => {
    switch (this.modeService.mode()) {
      case I18nMode.Inspect:
        return 'Dashed outlines mark translated text. Hover one to see its key.';
      case I18nMode.Edit:
        return 'Click an outlined message to edit it.';
      case I18nMode.QA:
        return `Wavy underlines mark messages with no ${this.t.currentLanguage()()} translation.`;
      default:
        return 'No marks. The page as your users see it.';
    }
  });

  protected toggleExpanded(): void {
    this.expanded.update((value) => !value);
  }

  protected selectMode(mode: I18nMode): void {
    this.modeService.setMode(mode);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.expanded()) {
      this.expanded.set(false);
      this.toggle()?.nativeElement.focus();
    }
  }
}
