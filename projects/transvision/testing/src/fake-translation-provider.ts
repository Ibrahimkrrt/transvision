import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { TranslationProvider } from 'transvision';

type SeedData = Record<string, Record<string, Record<string, string>>>;

@Injectable()
export class FakeTranslationProvider extends TranslationProvider {
  private data: SeedData = {};

  seed(namespace: string, language: string, translations: Record<string, string>): void {
    this.data = {
      ...this.data,
      [namespace]: {
        ...this.data[namespace],
        [language]: translations,
      },
    };
  }

  loadNamespace(namespace: string, language: string): Observable<Record<string, string>> {
    return of(this.data[namespace]?.[language] ?? {});
  }

  override saveMessage(
    namespace: string,
    language: string,
    key: string,
    value: string,
  ): Observable<void> {
    this.data = {
      ...this.data,
      [namespace]: {
        ...this.data[namespace],
        [language]: { ...this.data[namespace]?.[language], [key]: value },
      },
    };
    return of(undefined);
  }
}
