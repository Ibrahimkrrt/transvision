import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { TranslationConfig } from './models/translation-config';
import { TRANSLATION_CONFIG } from './translation-config.token';

export function provideTranslation(config: TranslationConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: TRANSLATION_CONFIG, useValue: config }]);
}
