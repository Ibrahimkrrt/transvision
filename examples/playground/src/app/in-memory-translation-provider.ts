import { Observable, of } from 'rxjs';
import { TranslationProvider } from 'transvision';
import { messages } from './i18n';

export class InMemoryTranslationProvider extends TranslationProvider {
  loadNamespace(namespace: string, language: string): Observable<Record<string, string>> {
    return of({ ...(messages[namespace]?.[language] ?? {}) });
  }

  override saveMessage(
    namespace: string,
    language: string,
    key: string,
    value: string,
  ): Observable<void> {
    const byLanguage = (messages[namespace] ??= {});
    (byLanguage[language] ??= {})[key] = value;
    return of(undefined);
  }
}
