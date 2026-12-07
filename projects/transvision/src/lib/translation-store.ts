import { Injectable, signal } from '@angular/core';

type TranslationsByLanguage = Record<string, Record<string, Record<string, string>>>;

@Injectable({ providedIn: 'root' })
export class TranslationStore {
  readonly translations = signal<TranslationsByLanguage>({});
  readonly currentLanguage = signal<string>('');
  private readonly missingKeys = signal<Record<string, Set<string>>>({});

  setLanguage(language: string): void {
    this.currentLanguage.set(language);
  }

  mergeNamespace(language: string, namespace: string, data: Record<string, string>): void {
    this.translations.update((current) => ({
      ...current,
      [language]: {
        ...current[language],
        [namespace]: {
          ...current[language]?.[namespace],
          ...data,
        },
      },
    }));
  }

  getMessage(language: string, namespace: string, key: string): string | undefined {
    return this.translations()[language]?.[namespace]?.[key];
  }

  loadedNamespaces(language: string): string[] {
    return Object.keys(this.translations()[language] ?? {});
  }

  // Returns whether this was newly recorded (false if already seen) — lets the facade fire
  // onMissingKey exactly once per key instead of once per render, since a namespace that hasn't
  // loaded yet gets re-evaluated on every change-detection pass until it does.
  recordMissingKey(language: string, key: string): boolean {
    const existing = this.missingKeys()[language];
    if (existing?.has(key)) {
      return false;
    }
    this.missingKeys.update((current) => ({
      ...current,
      [language]: new Set(current[language]).add(key),
    }));
    return true;
  }

  missingKeyCount(language: string): number {
    return this.missingKeys()[language]?.size ?? 0;
  }
}
