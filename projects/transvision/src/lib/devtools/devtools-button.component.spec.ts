import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from '../mode/i18n-mode.service';
import { TranslationFacade } from '../translation-facade';
import { DevtoolsButtonComponent } from './devtools-button.component';

function fakeTranslationFacade() {
  const currentLanguage = signal('fr');
  return {
    currentLanguage: () => currentLanguage,
    loadedNamespaces: () => ['common', 'list'],
    missingKeyCount: () => 3,
  };
}

describe('DevtoolsButtonComponent', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [DevtoolsButtonComponent],
      providers: [{ provide: TranslationFacade, useValue: fakeTranslationFacade() }],
    });
    const fixture = TestBed.createComponent(DevtoolsButtonComponent);
    fixture.detectChanges();
    return { fixture, compiled: fixture.nativeElement as HTMLElement };
  }

  it('renders only the collapsed toggle until clicked', () => {
    const { compiled } = setup();
    expect(compiled.querySelector('.tv-devtools__toggle')).not.toBeNull();
    expect(compiled.querySelector('.tv-devtools__panel')).toBeNull();
  });

  it('shows mode, language, namespaces, and missing-key count once expanded', () => {
    const { fixture, compiled } = setup();

    compiled.querySelector<HTMLButtonElement>('.tv-devtools__toggle')?.click();
    fixture.detectChanges();

    const panel = compiled.querySelector('.tv-devtools__panel') as HTMLElement;
    expect(panel).not.toBeNull();
    expect(panel.textContent).toContain('fr');
    expect(panel.textContent).toContain('common, list');
    expect(panel.textContent).toContain('3');
  });

  it('switches mode through a single modeService.setMode call', () => {
    const { fixture, compiled } = setup();
    const modeService = TestBed.inject(I18nModeService);

    compiled.querySelector<HTMLButtonElement>('.tv-devtools__toggle')?.click();
    fixture.detectChanges();
    const inspectButton = Array.from(
      compiled.querySelectorAll<HTMLButtonElement>('.tv-devtools__mode-btn'),
    ).find((button) => button.textContent?.trim() === 'Inspect');
    inspectButton?.click();

    expect(modeService.mode()).toBe(I18nMode.Inspect);
  });

  function open(fixture: ComponentFixture<DevtoolsButtonComponent>, compiled: HTMLElement) {
    compiled.querySelector<HTMLButtonElement>('.tv-devtools__toggle')?.click();
    fixture.detectChanges();
  }

  it('uses English row labels', () => {
    const { fixture, compiled } = setup();
    open(fixture, compiled);

    const text = compiled.querySelector('.tv-devtools__panel')?.textContent ?? '';
    expect(text).toContain('Language');
    expect(text).toContain('Namespaces');
    expect(text).toContain('Missing keys');
  });

  it('changes the hint with the mode', () => {
    const { fixture, compiled } = setup();
    const modeService = TestBed.inject(I18nModeService);
    open(fixture, compiled);
    const hint = () => compiled.querySelector('.tv-devtools__hint')?.textContent ?? '';

    expect(hint()).toContain('No marks');
    modeService.setMode(I18nMode.Edit);
    fixture.detectChanges();
    expect(hint()).toContain('Click an outlined message');
    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();
    expect(hint()).toContain('no fr translation');
  });

  it('shows a dot on the toggle only when marks are on', () => {
    const { fixture, compiled } = setup();
    const modeService = TestBed.inject(I18nModeService);
    expect(compiled.querySelector('.tv-devtools__dot')).toBeNull();

    modeService.setMode(I18nMode.Inspect);
    fixture.detectChanges();
    expect(compiled.querySelector('.tv-devtools__dot')).not.toBeNull();
  });

  it('closes the panel on Escape and refocuses the toggle', () => {
    const { fixture, compiled } = setup();
    document.body.appendChild(compiled);
    open(fixture, compiled);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(compiled.querySelector('.tv-devtools__panel')).toBeNull();
    expect(document.activeElement).toBe(compiled.querySelector('.tv-devtools__toggle'));
    compiled.remove();
  });
});
