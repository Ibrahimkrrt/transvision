import { firstValueFrom } from 'rxjs';
import { FakeTranslationProvider } from './fake-translation-provider';

describe('FakeTranslationProvider', () => {
  it('returns seeded translations for the matching namespace and language', async () => {
    const provider = new FakeTranslationProvider();
    provider.seed('common', 'fr', { save: 'Enregistrer' });

    const result = await firstValueFrom(provider.loadNamespace('common', 'fr'));

    expect(result).toEqual({ save: 'Enregistrer' });
  });

  it('returns an empty object for an unseeded namespace/language pair', async () => {
    const provider = new FakeTranslationProvider();

    const result = await firstValueFrom(provider.loadNamespace('common', 'en'));

    expect(result).toEqual({});
  });

  it('keeps namespaces and languages isolated from each other', async () => {
    const provider = new FakeTranslationProvider();
    provider.seed('common', 'fr', { save: 'Enregistrer' });
    provider.seed('common', 'en', { save: 'Save' });
    provider.seed('nav', 'fr', { home: 'Accueil' });

    const commonFr = await firstValueFrom(provider.loadNamespace('common', 'fr'));
    const commonEn = await firstValueFrom(provider.loadNamespace('common', 'en'));
    const navFr = await firstValueFrom(provider.loadNamespace('nav', 'fr'));

    expect(commonFr).toEqual({ save: 'Enregistrer' });
    expect(commonEn).toEqual({ save: 'Save' });
    expect(navFr).toEqual({ home: 'Accueil' });
  });

  it('saveMessage writes through to what loadNamespace later returns', async () => {
    const provider = new FakeTranslationProvider();
    provider.seed('common', 'fr', { save: 'Enregistrer' });

    await firstValueFrom(provider.saveMessage('common', 'fr', 'cancel', 'Annuler'));
    const result = await firstValueFrom(provider.loadNamespace('common', 'fr'));

    expect(result).toEqual({ save: 'Enregistrer', cancel: 'Annuler' });
  });
});
