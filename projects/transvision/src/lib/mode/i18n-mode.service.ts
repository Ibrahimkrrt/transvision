import { Injectable, signal } from '@angular/core';
import { I18nMode } from '../models/i18n-mode';

@Injectable({ providedIn: 'root' })
export class I18nModeService {
  private readonly modeSignal = signal<I18nMode>(I18nMode.Runtime);
  readonly mode = this.modeSignal.asReadonly();

  setMode(mode: I18nMode): void {
    this.modeSignal.set(mode);
  }
}
