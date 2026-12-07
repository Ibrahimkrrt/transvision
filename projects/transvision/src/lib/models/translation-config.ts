export interface TranslationConfig {
  defaultLanguage: string;
  fallbackLanguage: string;
  availableLanguages: string[];
  missingKeyStrategy: 'raw-key' | 'marker';
  onMissingKey?: (key: string, language: string) => void;
}
