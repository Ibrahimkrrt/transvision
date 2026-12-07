import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { TranslationProvider } from './models/translation-provider';
import { FakeTranslationProvider } from 'transvision/testing';
import { TranslationRepository } from './translation-repository';

describe('TranslationRepository', () => {
  function setup() {
    const fakeProvider = new FakeTranslationProvider();
    TestBed.configureTestingModule({
      providers: [{ provide: TranslationProvider, useValue: fakeProvider }],
    });
    const repository = TestBed.inject(TranslationRepository);
    return { fakeProvider, repository };
  }

  it("returns the provider's data for a namespace/language pair", async () => {
    const { fakeProvider, repository } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });

    const result = await firstValueFrom(repository.loadNamespace('common', 'fr'));

    expect(result).toEqual({ save: 'Enregistrer' });
  });

  it('never calls the provider twice for the same namespace/language pair', async () => {
    const { fakeProvider, repository } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });
    const spy = vi.spyOn(fakeProvider, 'loadNamespace');

    await firstValueFrom(repository.loadNamespace('common', 'fr'));
    await firstValueFrom(repository.loadNamespace('common', 'fr'));

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('calls the provider separately for different languages of the same namespace', async () => {
    const { fakeProvider, repository } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });
    fakeProvider.seed('common', 'en', { save: 'Save' });
    const spy = vi.spyOn(fakeProvider, 'loadNamespace');

    await firstValueFrom(repository.loadNamespace('common', 'fr'));
    await firstValueFrom(repository.loadNamespace('common', 'en'));

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('does not collide for distinct pairs that would share a key under naive `${language}::${namespace}` concatenation', async () => {
    // Under the old scheme, namespace='c'/language='a::b' and namespace='b::c'/language='a'
    // both produced the identical concatenated key "a::b::c".
    const { fakeProvider, repository } = setup();
    fakeProvider.seed('c', 'a::b', { save: 'first' });
    fakeProvider.seed('b::c', 'a', { save: 'second' });
    const spy = vi.spyOn(fakeProvider, 'loadNamespace');

    await firstValueFrom(repository.loadNamespace('c', 'a::b'));
    await firstValueFrom(repository.loadNamespace('b::c', 'a'));

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('canSave is true for a provider that implements saveMessage', () => {
    const { repository } = setup();
    expect(repository.canSave()).toBe(true);
  });

  it('canSave is false for a read-only provider', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: TranslationProvider, useValue: { loadNamespace: () => of({}) } }],
    });
    expect(TestBed.inject(TranslationRepository).canSave()).toBe(false);
  });

  it('errors when saving through a provider that does not support it', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: TranslationProvider, useValue: { loadNamespace: () => of({}) } }],
    });
    const repository = TestBed.inject(TranslationRepository);

    await expect(
      firstValueFrom(repository.saveMessage('common', 'fr', 'save', 'Enregistrer')),
    ).rejects.toThrow();
  });

  it('saveMessage patches the cache so a later cache-hit load reflects the edit', async () => {
    const { fakeProvider, repository } = setup();
    fakeProvider.seed('common', 'fr', { save: 'Enregistrer' });
    await firstValueFrom(repository.loadNamespace('common', 'fr'));

    await firstValueFrom(repository.saveMessage('common', 'fr', 'cancel', 'Annuler'));
    const reloaded = await firstValueFrom(repository.loadNamespace('common', 'fr'));

    expect(reloaded).toEqual({ save: 'Enregistrer', cancel: 'Annuler' });
  });
});
