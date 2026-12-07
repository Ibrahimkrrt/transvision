import { ChangeDetectionStrategy, Component, inject, isDevMode, signal } from '@angular/core';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from '../mode/i18n-mode.service';
import { TranslationFacade } from '../translation-facade';

@Component({
  selector: 'tv-devtools-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './devtools-button.component.html',
  styleUrl: './devtools-button.component.scss',
})
export class DevtoolsButtonComponent {
  protected readonly isDevMode = isDevMode;
  protected readonly modes = Object.values(I18nMode);
  protected readonly modeService = inject(I18nModeService);
  protected readonly t = inject(TranslationFacade);
  protected readonly expanded = signal(false);

  protected toggleExpanded(): void {
    this.expanded.update((value) => !value);
  }

  protected selectMode(mode: I18nMode): void {
    this.modeService.setMode(mode);
  }
}
