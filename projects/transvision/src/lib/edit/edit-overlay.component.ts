import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  effect,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { TranslationFacade } from '../translation-facade';
import { EditOverlayService } from './edit-overlay.service';

@Component({
  selector: 'tv-edit-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './edit-overlay.component.html',
  styleUrl: './edit-overlay.component.scss',
})
export class EditOverlayComponent {
  protected readonly overlay = inject(EditOverlayService);
  protected readonly t = inject(TranslationFacade);
  protected readonly drafts = signal<Partial<Record<string, string>>>({});
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  private readonly fields = viewChildren<ElementRef<HTMLTextAreaElement>>('field');
  private originals: Record<string, string> = {};

  constructor() {
    effect(() => {
      const key = this.overlay.activeKey();
      if (key) {
        void this.loadDrafts(key);
        this.fields()[0]?.nativeElement.focus();
      }
    });
  }

  protected updateDraft(language: string, value: string): void {
    this.drafts.update((current) => ({ ...current, [language]: value }));
  }

  protected async save(): Promise<void> {
    const key = this.overlay.activeKey();
    if (!key || !this.t.canSaveMessages()) {
      return;
    }

    const dirty: [string, string][] = [];
    for (const [language, value] of Object.entries(this.drafts())) {
      if (value !== undefined && this.originals[language] !== value) {
        dirty.push([language, value]);
      }
    }
    if (dirty.length === 0) {
      this.overlay.close();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);
    try {
      await Promise.all(
        dirty.map(([language, value]) => firstValueFrom(this.t.saveMessage(key, language, value))),
      );
      this.overlay.close();
    } catch (error) {
      this.errorMessage.set(this.describeSaveError(error));
    } finally {
      this.saving.set(false);
    }
  }

  // The app's HTTP error interceptor throws its own error type carrying a `status`, which this
  // library can't import (the dependency only ever goes app -> library, never the reverse) — a
  // duck-typed status check works regardless of the concrete class. Surfacing the raw
  // "Http failure response for <url>: 401 Unauthorized" message directly, as this used to,
  // confirmed live to be exactly what an unauthenticated save actually showed the user.
  private describeSaveError(error: unknown): string {
    const status = (error as { status?: unknown } | null)?.status;
    if (status === 401) {
      return 'Connectez-vous pour enregistrer cette modification.';
    }
    return 'Échec de l’enregistrement.';
  }

  protected cancel(): void {
    this.overlay.close();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.overlay.activeKey()) {
      this.cancel();
    }
  }

  private async loadDrafts(key: string): Promise<void> {
    const namespace = key.slice(0, key.indexOf('.'));
    await this.t.loadNamespaceForAllLanguages(namespace);

    const values: Record<string, string> = {};
    for (const language of this.t.availableLanguages()) {
      values[language] = this.t.rawMessage(key, language) ?? '';
    }
    this.originals = values;
    this.drafts.set(values);
  }
}
