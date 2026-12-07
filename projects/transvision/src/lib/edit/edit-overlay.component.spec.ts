import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { TranslationFacade } from '../translation-facade';
import { EditOverlayService } from './edit-overlay.service';
import { EditOverlayComponent } from './edit-overlay.component';

function fakeTranslationFacade(overrides: Partial<Record<string, unknown>> = {}) {
  const raw: Record<string, Record<string, string>> = {
    fr: { 'list.title': 'Marché' },
    en: { 'list.title': 'Market' },
  };
  return {
    availableLanguages: () => ['fr', 'en'],
    canSaveMessages: vi.fn().mockReturnValue(true),
    rawMessage: (key: string, language: string) => raw[language]?.[key],
    loadNamespaceForAllLanguages: vi.fn().mockResolvedValue(undefined),
    saveMessage: vi.fn().mockReturnValue(of(undefined)),
    ...overrides,
  };
}

describe('EditOverlayComponent', () => {
  function setup(facadeOverrides: Partial<Record<string, unknown>> = {}) {
    const facade = fakeTranslationFacade(facadeOverrides);
    TestBed.configureTestingModule({
      imports: [EditOverlayComponent],
      providers: [{ provide: TranslationFacade, useValue: facade }],
    });
    const fixture = TestBed.createComponent(EditOverlayComponent);
    const overlay = TestBed.inject(EditOverlayService);
    return { fixture, compiled: fixture.nativeElement as HTMLElement, overlay, facade };
  }

  it('renders nothing when no key is being edited', () => {
    const { fixture, compiled } = setup();
    fixture.detectChanges();
    expect(compiled.querySelector('.tv-overlay')).toBeNull();
  });

  async function openAndSettle(
    fixture: ReturnType<typeof TestBed.createComponent>,
    overlay: EditOverlayService,
    key: string,
  ) {
    overlay.open(key);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('shows a field per available language, prefilled with its stored value', async () => {
    const { fixture, compiled, overlay } = setup();
    await openAndSettle(fixture, overlay, 'list.title');

    const fields = Array.from(
      compiled.querySelectorAll<HTMLTextAreaElement>('.tv-overlay__field textarea'),
    );
    expect(fields.map((field) => field.value)).toEqual(['Marché', 'Market']);
  });

  it('shows a notice and disables save when the provider cannot save', async () => {
    const { fixture, compiled, overlay } = setup({
      canSaveMessages: vi.fn().mockReturnValue(false),
    });
    await openAndSettle(fixture, overlay, 'list.title');

    expect(compiled.querySelector('.tv-overlay__notice')).not.toBeNull();
    expect(compiled.querySelector<HTMLButtonElement>('.tv-overlay__save')?.disabled).toBe(true);
  });

  it('saves only the languages that were actually edited, then closes', async () => {
    const { fixture, compiled, overlay, facade } = setup();
    await openAndSettle(fixture, overlay, 'list.title');

    const [frField] = Array.from(
      compiled.querySelectorAll<HTMLTextAreaElement>('.tv-overlay__field textarea'),
    );
    frField.value = 'Marché mis à jour';
    frField.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    compiled.querySelector<HTMLButtonElement>('.tv-overlay__save')?.click();
    await fixture.whenStable();

    expect(facade.saveMessage).toHaveBeenCalledTimes(1);
    expect(facade.saveMessage).toHaveBeenCalledWith('list.title', 'fr', 'Marché mis à jour');
    expect(overlay.activeKey()).toBeNull();
  });

  // Regression for a live bug: an unauthenticated save showed the raw
  // "Http failure response for <url>: 401 Unauthorized" string verbatim in the UI, because the
  // old catch block used error.message directly — this app's own error interceptor throws its
  // own error type (unavailable to this library) but always carries a `status`.
  it('shows a sign-in prompt, not the raw HTTP error, when saving fails with 401', async () => {
    const { fixture, compiled, overlay } = setup({
      saveMessage: vi.fn().mockReturnValue(
        throwError(() => ({
          status: 401,
          message:
            'Http failure response for https://example.test/translations/fr/title: 401 Unauthorized',
        })),
      ),
    });
    await openAndSettle(fixture, overlay, 'list.title');

    const [frField] = Array.from(
      compiled.querySelectorAll<HTMLTextAreaElement>('.tv-overlay__field textarea'),
    );
    frField.value = 'Marché mis à jour';
    frField.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    compiled.querySelector<HTMLButtonElement>('.tv-overlay__save')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    const message = compiled.querySelector('.tv-overlay__error')?.textContent ?? '';
    expect(message).toContain('Connectez-vous');
    expect(message).not.toContain('Http failure response');
  });

  it('shows a generic failure message for any other save error', async () => {
    const { fixture, compiled, overlay } = setup({
      saveMessage: vi.fn().mockReturnValue(throwError(() => ({ status: 500, message: 'boom' }))),
    });
    await openAndSettle(fixture, overlay, 'list.title');

    const [frField] = Array.from(
      compiled.querySelectorAll<HTMLTextAreaElement>('.tv-overlay__field textarea'),
    );
    frField.value = 'Marché mis à jour';
    frField.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    compiled.querySelector<HTMLButtonElement>('.tv-overlay__save')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelector('.tv-overlay__error')?.textContent).toContain(
      'Échec de l’enregistrement',
    );
  });

  it('cancel closes without saving', async () => {
    const { fixture, compiled, overlay, facade } = setup();
    await openAndSettle(fixture, overlay, 'list.title');

    compiled.querySelector<HTMLButtonElement>('.tv-overlay__cancel')?.click();

    expect(facade.saveMessage).not.toHaveBeenCalled();
    expect(overlay.activeKey()).toBeNull();
  });
});
