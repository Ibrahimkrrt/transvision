import { TestBed } from '@angular/core/testing';
import { TranslationStore } from './translation-store';

describe('TranslationStore', () => {
  function setup() {
    TestBed.configureTestingModule({});
    return TestBed.inject(TranslationStore);
  }

  it('returns undefined for a key that was never merged in', () => {
    const store = setup();
    expect(store.getMessage('fr', 'common', 'save')).toBeUndefined();
  });

  it('returns a merged message for its language, namespace, and key', () => {
    const store = setup();
    store.mergeNamespace('fr', 'common', { save: 'Enregistrer' });
    expect(store.getMessage('fr', 'common', 'save')).toBe('Enregistrer');
  });

  it('keeps namespaces isolated from each other within the same language', () => {
    const store = setup();
    store.mergeNamespace('fr', 'common', { save: 'Enregistrer' });
    store.mergeNamespace('fr', 'nav', { home: 'Accueil' });
    expect(store.getMessage('fr', 'common', 'save')).toBe('Enregistrer');
    expect(store.getMessage('fr', 'nav', 'home')).toBe('Accueil');
    expect(store.getMessage('fr', 'common', 'home')).toBeUndefined();
  });

  it('keeps languages isolated from each other within the same namespace', () => {
    const store = setup();
    store.mergeNamespace('fr', 'common', { save: 'Enregistrer' });
    store.mergeNamespace('en', 'common', { save: 'Save' });
    expect(store.getMessage('fr', 'common', 'save')).toBe('Enregistrer');
    expect(store.getMessage('en', 'common', 'save')).toBe('Save');
  });

  it('merges new keys into an already-populated namespace without dropping existing ones', () => {
    const store = setup();
    store.mergeNamespace('fr', 'common', { save: 'Enregistrer' });
    store.mergeNamespace('fr', 'common', { cancel: 'Annuler' });
    expect(store.getMessage('fr', 'common', 'save')).toBe('Enregistrer');
    expect(store.getMessage('fr', 'common', 'cancel')).toBe('Annuler');
  });

  it('reflects setLanguage in the currentLanguage signal', () => {
    const store = setup();
    store.setLanguage('en');
    expect(store.currentLanguage()).toBe('en');
  });

  it('lists loaded namespaces for a language, empty for one never merged', () => {
    const store = setup();
    store.mergeNamespace('fr', 'common', { save: 'Enregistrer' });
    store.mergeNamespace('fr', 'nav', { home: 'Accueil' });
    expect(store.loadedNamespaces('fr')).toEqual(['common', 'nav']);
    expect(store.loadedNamespaces('en')).toEqual([]);
  });

  it('recordMissingKey returns whether the key was newly recorded, for callers that only want to react once', () => {
    const store = setup();
    expect(store.recordMissingKey('fr', 'common.save')).toBe(true);
    expect(store.recordMissingKey('fr', 'common.save')).toBe(false);
  });

  it('counts each distinct missing key once per language, not once per occurrence', () => {
    const store = setup();
    store.recordMissingKey('fr', 'common.save');
    store.recordMissingKey('fr', 'common.save');
    store.recordMissingKey('fr', 'common.cancel');
    store.recordMissingKey('en', 'common.save');
    expect(store.missingKeyCount('fr')).toBe(2);
    expect(store.missingKeyCount('en')).toBe(1);
  });
});
