import { Injectable, inject } from '@angular/core';
import { Observable, of, shareReplay, take, tap, throwError } from 'rxjs';
import { TranslationProvider } from './models/translation-provider';

@Injectable({ providedIn: 'root' })
export class TranslationRepository {
  private readonly provider = inject(TranslationProvider);
  private readonly cache = new Map<string, Map<string, Observable<Record<string, string>>>>();

  loadNamespace(namespace: string, language: string): Observable<Record<string, string>> {
    let byNamespace = this.cache.get(language);
    if (!byNamespace) {
      byNamespace = new Map<string, Observable<Record<string, string>>>();
      this.cache.set(language, byNamespace);
    }

    const cached = byNamespace.get(namespace);
    if (cached) {
      return cached;
    }

    const request$ = this.provider.loadNamespace(namespace, language).pipe(shareReplay(1));
    byNamespace.set(namespace, request$);
    return request$;
  }

  canSave(): boolean {
    return this.provider.saveMessage !== undefined;
  }

  saveMessage(namespace: string, language: string, key: string, value: string): Observable<void> {
    if (!this.provider.saveMessage) {
      return throwError(
        () => new Error('Active TranslationProvider does not support saving translations.'),
      );
    }
    return this.provider
      .saveMessage(namespace, language, key, value)
      .pipe(tap(() => this.patchCache(namespace, language, key, value)));
  }

  // Keeps a cached namespace/language in sync with a save, so a later cache-hit loadNamespace()
  // (e.g. switching language away and back) doesn't re-merge stale pre-edit data over the store.
  private patchCache(namespace: string, language: string, key: string, value: string): void {
    const cached$ = this.cache.get(language)?.get(namespace);
    if (!cached$) {
      return;
    }
    cached$.pipe(take(1)).subscribe((current) => {
      this.cache
        .get(language)!
        .set(namespace, of({ ...current, [key]: value }).pipe(shareReplay(1)));
    });
  }
}
