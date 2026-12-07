import { Observable } from 'rxjs';

export abstract class TranslationProvider {
  abstract loadNamespace(namespace: string, language: string): Observable<Record<string, string>>;

  // Optional: a read-only provider (e.g. static JSON files) has nothing meaningful to implement
  // here. Consumers must check TranslationRepository.canSave() before calling — Interface
  // Segregation over forcing every provider to carry a write contract it can't honor.
  saveMessage?(namespace: string, language: string, key: string, value: string): Observable<void>;
}
