import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from '../mode/i18n-mode.service';
import { TranslationFacade } from '../translation-facade';
import { QaIssue } from '../qa/qa-checks';
import { QaRegistry } from '../qa/qa-registry';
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
    expect(hint()).toContain('mark translation issues');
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
  describe('QA issues', () => {
    const missing: QaIssue = { type: 'missing', severity: 'error', label: 'Missing', detail: 'd' };
    const fallback: QaIssue = {
      type: 'fallback',
      severity: 'warning',
      label: 'Fallback',
      detail: 'd',
    };
    const placeholder: QaIssue = {
      type: 'placeholder',
      severity: 'error',
      label: 'Placeholders',
      detail: 'd',
    };
    const created: HTMLElement[] = [];
    const pending: (() => void)[] = [];

    function target(key: string, issues: QaIssue[]): HTMLElement {
      const el = document.createElement('p');
      el.scrollIntoView = vi.fn();
      document.body.appendChild(el);
      created.push(el);
      pending.push(() => TestBed.inject(QaRegistry).set(el, key, issues));
      return el;
    }

    function openQa() {
      const ctx = setup();
      pending.splice(0).forEach((seed) => seed());
      TestBed.inject(I18nModeService).setMode(I18nMode.QA);
      open(ctx.fixture, ctx.compiled);
      return ctx;
    }

    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    afterEach(() => {
      pending.length = 0;
      created.splice(0).forEach((el) => el.remove());
      document.getElementById('tv-key-tooltip')?.remove();
    });

    it('only shows the section in QA mode', () => {
      const { fixture, compiled } = setup();
      TestBed.inject(QaRegistry).set(target('a', [missing]), 'a', [missing]);
      open(fixture, compiled);
      expect(compiled.querySelector('.tv-devtools__qa')).toBeNull();

      TestBed.inject(I18nModeService).setMode(I18nMode.QA);
      fixture.detectChanges();
      expect(compiled.querySelector('section[aria-label="QA issues"]')).not.toBeNull();
    });

    it('shows an empty state without issues', () => {
      const { fixture, compiled } = openQa();
      fixture.detectChanges();
      expect(compiled.querySelector('.tv-devtools__qa-empty')?.textContent).toContain(
        'No issues on this page.',
      );
      expect(compiled.querySelector('.tv-devtools__next')).toBeNull();
    });

    it('shows chips by severity and a list in document order', () => {
      target('a.first', [missing]);
      target('b.second', [fallback, placeholder]);
      target('c.third', [placeholder]);
      const { fixture, compiled } = openQa();
      fixture.detectChanges();

      const chips = Array.from(compiled.querySelectorAll('.tv-devtools__chip')).map((c) =>
        c.textContent?.trim().replace(/\s+/g, ' '),
      );
      expect(chips).toEqual(['1 Missing', '2 Placeholders', '1 Fallback']);

      const items = compiled.querySelectorAll<HTMLButtonElement>('.tv-devtools__qa-item');
      expect(items.length).toBe(3);
      expect(items[0].getAttribute('aria-label')).toBe('a.first: Missing');
      expect(items[1].getAttribute('aria-label')).toBe('b.second: Fallback and 1 more');
      expect(items[1].textContent).toContain('+1');
    });

    it('activating an entry scrolls, pulses and shows the tooltip', async () => {
      const el = target('a.first', [missing]);
      const { fixture, compiled } = openQa();
      fixture.detectChanges();

      compiled.querySelector<HTMLButtonElement>('.tv-devtools__qa-item')?.click();
      fixture.detectChanges();
      await frame();

      expect(el.scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'instant' });
      expect(el.classList.contains('tv-qa-pulse')).toBe(true);
      const tip = document.querySelector('[role="tooltip"]');
      expect(tip?.textContent).toContain('a.first');
      expect(compiled.querySelector('.tv-devtools__qa-item')?.getAttribute('aria-current')).toBe(
        'true',
      );
    });

    it('Next cycles through the entries and wraps', () => {
      const a = target('a', [missing]);
      const b = target('b', [fallback]);
      const { fixture, compiled } = openQa();
      fixture.detectChanges();
      const next = compiled.querySelector<HTMLButtonElement>('.tv-devtools__next')!;
      const position = () => compiled.querySelector('.tv-devtools__qa-position')?.textContent;

      expect(position()).toContain('- / 2');
      next.click();
      fixture.detectChanges();
      expect(position()).toBe('1 / 2');
      expect(a.scrollIntoView).toHaveBeenCalledTimes(1);
      next.click();
      fixture.detectChanges();
      expect(position()).toBe('2 / 2');
      expect(b.scrollIntoView).toHaveBeenCalledTimes(1);
      next.click();
      fixture.detectChanges();
      expect(position()).toBe('1 / 2');
      expect(a.scrollIntoView).toHaveBeenCalledTimes(2);
    });
  });
});
