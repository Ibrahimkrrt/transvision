import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideTranslation, TranslationProvider } from 'transvision';
import { InMemoryTranslationProvider } from './in-memory-translation-provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideTranslation({
      defaultLanguage: 'en',
      fallbackLanguage: 'en',
      availableLanguages: ['en', 'fr'],
      missingKeyStrategy: 'marker',
    }),
    { provide: TranslationProvider, useClass: InMemoryTranslationProvider },
  ],
};
