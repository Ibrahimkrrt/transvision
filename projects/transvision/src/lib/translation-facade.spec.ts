import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { TranslationProvider } from './models/translation-provider';
import { TranslationConfig } from './models/translation-config';
import { TRANSLATION_CONFIG } from './translation-config.token';
import { FakeTranslationProvider } from 'transvision/testing';
import { TranslationFacade } from './translation-facade';

describe('TranslationFacade', () => {
  function setup(configOverrides: Partial<TranslationConfig> = {}) {
    const fakeProvider = new FakeTranslationProvider();
    const onMissingKey = vi.fn();
    const config: TranslationConfig = {
      defaultLanguage: 'fr',
      fallbackLanguage: 'en',
      availableLanguages: ['fr', 'en'],
      missingKeyStrategy: 'raw-key',
      onMissingKey,
      ...configOverrides,
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLATION_CONFIG, useValue: config },
        { provide: TranslationProvider, useValue: fakeProvider },
      ],
    });

    const facade = TestBed.inject(TranslationFacade);
    return { facade, fakeProvider, onMissingKey };
  }

  it('sets currentLanguage to defaultLanguage on construction', () => {
    const { facade } = setup();
    expect(facade.currentLanguage()()).toBe('fr');
  });

  it('exposes availableLanguages from config', () => {
    const { facade } = setup();
    expect(facade.availableLanguages()).toEqual(['fr', 'en']);
  });

  it('resolves a plain key in the current language after loadNamespace', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });

    await facade.loadNamespace('common');

    expect(facade.translate('common.save')).toBe('Enregistrer');
  });

  it('resolves ICU plural messages through the formatter', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('basket', 'fr', {
      itemCount: '{count, plural, one {# article} other {# articles}}',
    });

    await facade.loadNamespace('basket');

    expect(facade.translate('basket.itemCount', { count: 0 })).toBe('0 article');
    expect(facade.translate('basket.itemCount', { count: 1 })).toBe('1 article');
    expect(facade.translate('basket.itemCount', { count: 5 })).toBe('5 articles');
  });

  it('falls back to the fallback language when the key is missing in the current language', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'en', { save: 'Save' });

    await facade.loadNamespace('common');

    expect(facade.translate('common.save')).toBe('Save');
  });

  it('never triggers onMissingKey when fallback resolution succeeds', async () => {
    const { facade, fakeProvider, onMissingKey } = setup();
    fakeProvider.seed('common', 'en', { save: 'Save' });

    await facade.loadNamespace('common');
    facade.translate('common.save');

    expect(onMissingKey).not.toHaveBeenCalled();
  });

  it('returns the raw key and calls onMissingKey when strategy is raw-key and nothing resolves', async () => {
    const { facade, onMissingKey } = setup({ missingKeyStrategy: 'raw-key' });

    await facade.loadNamespace('common');

    expect(facade.translate('common.save')).toBe('common.save');
    // recordMissingKey/onMissingKey are deferred to a microtask — see translate()'s own comment:
    // calling them synchronously would hit NG0600 when translate() runs from template rendering.
    await Promise.resolve();
    expect(onMissingKey).toHaveBeenCalledWith('common.save', 'fr');
  });

  // A namespace mid-load gets its consumer's template re-evaluated on every change-detection
  // pass until it resolves — translate() is called for the same missing key many times in that
  // window. onMissingKey firing on every one of those (not just the first) is exactly what
  // produced dozens of duplicate console warnings for a real page load, confirmed live.
  it('calls onMissingKey only once per key, even when translate() is called for it repeatedly', async () => {
    const { facade, onMissingKey } = setup({ missingKeyStrategy: 'raw-key' });
    await facade.loadNamespace('common');

    facade.translate('common.save');
    facade.translate('common.save');
    facade.translate('common.save');
    await Promise.resolve();

    expect(onMissingKey).toHaveBeenCalledTimes(1);
  });

  // A page namespace loads fire-and-forget (unlike 'common', which blocks first render) — the
  // first render or two races the fetch and calls translate() before the namespace has landed at
  // all. That's expected timing, not a content gap, so it must stay silent: warning here would
  // fire on every such page's initial paint even though the key resolves correctly moments later.
  it('never calls onMissingKey while the namespace itself has not loaded yet', () => {
    const { facade, onMissingKey } = setup({ missingKeyStrategy: 'raw-key' });

    facade.translate('list.title');

    expect(onMissingKey).not.toHaveBeenCalled();
  });

  it('returns the marker and calls onMissingKey when strategy is marker and nothing resolves', async () => {
    const { facade, onMissingKey } = setup({ missingKeyStrategy: 'marker' });

    await facade.loadNamespace('common');

    expect(facade.translate('common.save')).toBe('⚠ Missing Translation: common.save');
    await Promise.resolve();
    expect(onMissingKey).toHaveBeenCalledWith('common.save', 'fr');
  });

  it('never returns an empty string', async () => {
    const { facade } = setup({ missingKeyStrategy: 'raw-key' });
    const result = facade.translate('nonexistent.key');
    expect(result).not.toBe('');
  });

  it('switches currentLanguage on setLanguage', () => {
    const { facade } = setup();
    facade.setLanguage('en');
    expect(facade.currentLanguage()()).toBe('en');
  });

  it('resolves the newly selected language after setLanguage once its namespace is loaded', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });
    fakeProvider.seed('common', 'en', { save: 'Save' });
    await facade.loadNamespace('common');

    facade.setLanguage('en');

    expect(facade.translate('common.save')).toBe('Save');
  });

  it('lists namespaces loaded for the current language', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });
    fakeProvider.seed('list', 'fr', { title: 'Marché' });

    await facade.loadNamespace('common');
    await facade.loadNamespace('list');

    expect(facade.loadedNamespaces()).toEqual(['common', 'list']);
  });

  it('counts distinct missing keys for the current language only', async () => {
    const { facade } = setup({ missingKeyStrategy: 'raw-key' });
    await facade.loadNamespace('common');

    facade.translate('common.save');
    facade.translate('common.save');
    facade.translate('common.cancel');
    await Promise.resolve();

    expect(facade.missingKeyCount()).toBe(2);

    facade.setLanguage('en');
    expect(facade.missingKeyCount()).toBe(0);
  });

  it("rawMessage returns a language's stored value regardless of the current language", async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'en', { save: 'Save' });
    await facade.loadNamespaceForAllLanguages('common');

    expect(facade.rawMessage('common.save', 'en')).toBe('Save');
    expect(facade.rawMessage('common.save', 'fr')).toBeUndefined();
  });

  it('treats an empty or whitespace-only current message as missing and uses the fallback', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'fr', { save: '', cancel: '   ' });
    fakeProvider.seed('common', 'en', { save: 'Save', cancel: 'Cancel' });
    await facade.loadNamespace('common');

    expect(facade.translate('common.save')).toBe('Save');
    expect(facade.translate('common.cancel')).toBe('Cancel');
  });

  it('returns the raw key and records a missing key when both messages are empty', async () => {
    const { facade, fakeProvider, onMissingKey } = setup();
    fakeProvider.seed('common', 'fr', { save: '' });
    fakeProvider.seed('common', 'en', { save: ' ' });
    await facade.loadNamespace('common');

    expect(facade.translate('common.save')).toBe('common.save');
    await Promise.resolve();
    expect(onMissingKey).toHaveBeenCalledWith('common.save', 'fr');
    expect(facade.missingKeyCount()).toBe(1);
  });

  it('rawMessage still returns an empty string as stored', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'fr', { save: '' });
    await facade.loadNamespace('common');

    expect(facade.rawMessage('common.save', 'fr')).toBe('');
  });

  it('loadNamespaceForAllLanguages loads every configured language, not just current+fallback', async () => {
    const { facade, fakeProvider } = setup({ availableLanguages: ['fr', 'en', 'es'] });
    fakeProvider.seed('common', 'es', { save: 'Guardar' });

    await facade.loadNamespaceForAllLanguages('common');

    expect(facade.rawMessage('common.save', 'es')).toBe('Guardar');
  });

  it("canSaveMessages reflects the active provider's save support", () => {
    const { facade } = setup();
    expect(facade.canSaveMessages()).toBe(true);
  });

  it('saveMessage persists through the provider and updates the live store', async () => {
    const { facade, fakeProvider } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });
    await facade.loadNamespace('common');

    await firstValueFrom(facade.saveMessage('common.save', 'fr', 'Sauvegarder'));

    expect(facade.translate('common.save')).toBe('Sauvegarder');
  });
});
