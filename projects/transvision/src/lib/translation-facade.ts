import { Injectable, Signal, inject } from '@angular/core';
import { Observable, firstValueFrom, tap } from 'rxjs';
import { TRANSLATION_CONFIG } from './translation-config.token';
import { TranslationRepository } from './translation-repository';
import { TranslationStore } from './translation-store';
import { formatMessage } from './formatting/message-formatter';
import { hasText } from './has-text';

function splitKey(key: string): [namespace: string, messageKey: string] {
  const dotIndex = key.indexOf('.');
  if (dotIndex === -1) {
    throw new Error(`Translation key must be in "namespace.key" form, got: ${key}`);
  }
  return [key.slice(0, dotIndex), key.slice(dotIndex + 1)];
}

@Injectable({ providedIn: 'root' })
export class TranslationFacade {
  private readonly config = inject(TRANSLATION_CONFIG);
  private readonly store = inject(TranslationStore);
  private readonly repository = inject(TranslationRepository);

  constructor() {
    this.store.setLanguage(this.config.defaultLanguage);
  }

  translate(key: string, params?: Record<string, unknown>): string {
    const [namespace, messageKey] = splitKey(key);
    const language = this.store.currentLanguage();

    const currentMessage = this.store.getMessage(language, namespace, messageKey);
    if (hasText(currentMessage)) {
      return formatMessage(currentMessage, params, language);
    }

    const fallbackMessage = this.store.getMessage(
      this.config.fallbackLanguage,
      namespace,
      messageKey,
    );
    if (hasText(fallbackMessage)) {
      return formatMessage(fallbackMessage, params, this.config.fallbackLanguage);
    }

    // A namespace not loaded yet (fire-and-forget loadNamespace still in flight — every page
    // namespace except 'common' works this way) isn't a genuine miss, just a render that raced
    // the fetch. Warning about it would fire on every such page's first paint even though the
    // key resolves correctly moments later. Only warn once the namespace has actually landed for
    // this language (or its fallback) and the key is still absent — that's a real content gap.
    const namespaceLoaded =
      this.store.loadedNamespaces(language).includes(namespace) ||
      this.store.loadedNamespaces(this.config.fallbackLanguage).includes(namespace);

    if (namespaceLoaded) {
      // Deferred: translate() runs from template interpolation, so a signal write here (as
      // recordMissingKey does) would hit NG0600 ("writing to signals is not allowed while Angular
      // renders the template") — confirmed live, not theoretical. A microtask runs after the
      // current synchronous render pass finishes, which is all that's needed; onMissingKey is
      // deferred alongside it since it's arbitrary caller-supplied code with the same constraint.
      //
      // onMissingKey only fires when recordMissingKey newly recorded the key, not on every call —
      // a namespace mid-load gets re-evaluated on every change-detection pass until it resolves, so
      // without this a page with N untranslated strings logs N warnings per render, repeatedly,
      // for the entire loading window (confirmed live: dozens of duplicate console lines for what
      // is, at most, N genuine misses).
      queueMicrotask(() => {
        if (this.store.recordMissingKey(language, key)) {
          this.config.onMissingKey?.(key, language);
        }
      });
    }
    return this.config.missingKeyStrategy === 'marker' ? `⚠ Missing Translation: ${key}` : key;
  }

  loadedNamespaces(): string[] {
    return this.store.loadedNamespaces(this.store.currentLanguage());
  }

  missingKeyCount(): number {
    return this.store.missingKeyCount(this.store.currentLanguage());
  }

  setLanguage(language: string): void {
    this.store.setLanguage(language);
  }

  currentLanguage(): Signal<string> {
    return this.store.currentLanguage;
  }

  availableLanguages(): readonly string[] {
    return this.config.availableLanguages;
  }

  async loadNamespace(namespace: string): Promise<void> {
    const languages = new Set([this.store.currentLanguage(), this.config.fallbackLanguage]);
    await this.loadNamespaceForLanguages(namespace, languages);
  }

  // Edit overlay needs every language's value present, not just current+fallback — otherwise a
  // language nobody has switched to yet would show as falsely empty rather than genuinely untranslated.
  async loadNamespaceForAllLanguages(namespace: string): Promise<void> {
    await this.loadNamespaceForLanguages(namespace, this.config.availableLanguages);
  }

  private async loadNamespaceForLanguages(
    namespace: string,
    languages: Iterable<string>,
  ): Promise<void> {
    await Promise.all(
      Array.from(new Set(languages)).map(async (language) => {
        const data = await firstValueFrom(this.repository.loadNamespace(namespace, language));
        this.store.mergeNamespace(language, namespace, data);
      }),
    );
  }

  rawMessage(key: string, language: string): string | undefined {
    const [namespace, messageKey] = splitKey(key);
    return this.store.getMessage(language, namespace, messageKey);
  }

  canSaveMessages(): boolean {
    return this.repository.canSave();
  }

  saveMessage(key: string, language: string, value: string): Observable<void> {
    const [namespace, messageKey] = splitKey(key);
    return this.repository
      .saveMessage(namespace, language, messageKey, value)
      .pipe(tap(() => this.store.mergeNamespace(language, namespace, { [messageKey]: value })));
  }
}
