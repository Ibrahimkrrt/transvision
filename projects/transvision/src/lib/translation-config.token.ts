import { InjectionToken } from '@angular/core';
import { TranslationConfig } from './models/translation-config';

export const TRANSLATION_CONFIG = new InjectionToken<TranslationConfig>('TRANSLATION_CONFIG');
