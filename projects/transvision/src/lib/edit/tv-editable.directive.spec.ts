import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FakeTranslationProvider } from 'transvision/testing';
import { I18nMode } from '../models/i18n-mode';
import { TranslationConfig } from '../models/translation-config';
import { TranslationProvider } from '../models/translation-provider';
import { I18nModeService } from '../mode/i18n-mode.service';
import { TRANSLATION_CONFIG } from '../translation-config.token';
import { TranslationFacade } from '../translation-facade';
import { QaRegistry } from '../qa/qa-registry';
import { EditOverlayService } from './edit-overlay.service';
import { TvEditableDirective } from './tv-editable.directive';

@Component({
  selector: 'tv-test-host',
  imports: [TvEditableDirective],
  template: `
    <h1 tvEditable="list.title">Marché</h1>
    <a href="/scan" tvEditable="common.nav.scan">Scanner</a>
  `,
})
class TestHostComponent {}

function tooltipEl(): HTMLElement | null {
  return document.getElementById('tv-key-tooltip');
}

describe('TvEditableDirective', () => {
  // The directive intercepts clicks via a document-level capture listener (see its own comment
  // for why), which only fires for nodes actually connected to `document` — a bare TestBed
  // fixture isn't, so it must be appended to the body for click-dispatch tests to see it.
  function setup() {
    const fakeProvider = new FakeTranslationProvider();
    const config: TranslationConfig = {
      defaultLanguage: 'fr',
      fallbackLanguage: 'fr',
      availableLanguages: ['fr', 'en'],
      missingKeyStrategy: 'raw-key',
    };
    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        { provide: TRANSLATION_CONFIG, useValue: config },
        { provide: TranslationProvider, useValue: fakeProvider },
      ],
    });
    const fixture = TestBed.createComponent(TestHostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const heading = fixture.nativeElement.querySelector('h1') as HTMLElement;
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    const modeService = TestBed.inject(I18nModeService);
    const overlay = TestBed.inject(EditOverlayService);
    const facade = TestBed.inject(TranslationFacade);
    return { fixture, heading, link, modeService, overlay, facade };
  }

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('carries no tv-editable class or data-key in Runtime mode', () => {
    const { heading } = setup();
    expect(heading.classList.contains('tv-editable')).toBe(false);
    expect(heading.getAttribute('data-key')).toBeNull();
  });

  it('adds the class and data-key once switched to Edit mode', () => {
    const { fixture, heading, modeService } = setup();

    modeService.setMode(I18nMode.Edit);
    fixture.detectChanges();

    expect(heading.classList.contains('tv-editable')).toBe(true);
    expect(heading.getAttribute('data-key')).toBe('list.title');
  });

  it('removes the class and data-key when leaving Edit mode', () => {
    const { fixture, heading, modeService } = setup();
    modeService.setMode(I18nMode.Edit);
    fixture.detectChanges();

    modeService.setMode(I18nMode.Runtime);
    fixture.detectChanges();

    expect(heading.classList.contains('tv-editable')).toBe(false);
    expect(heading.getAttribute('data-key')).toBeNull();
  });

  it('opens the overlay on click while in Edit mode', () => {
    const { heading, modeService, overlay } = setup();
    modeService.setMode(I18nMode.Edit);

    heading.click();

    expect(overlay.activeKey()).toBe('list.title');
  });

  it('does nothing on click outside Edit mode', () => {
    const { heading, overlay } = setup();

    heading.click();

    expect(overlay.activeKey()).toBeNull();
  });

  // Regression for a live bug: a nav link with both tvEditable and routerLink navigated away
  // instead of opening the editor, because the directive's old same-element stopPropagation()
  // couldn't preempt routerLink's own click listener on that same element.
  it('stops a sibling click listener on the same element from firing while in Edit mode', () => {
    const { link, modeService, overlay } = setup();
    modeService.setMode(I18nMode.Edit);
    const siblingListener = vi.fn();
    link.addEventListener('click', siblingListener);

    link.click();

    expect(siblingListener).not.toHaveBeenCalled();
    expect(overlay.activeKey()).toBe('common.nav.scan');
  });

  it('lets a sibling click listener fire normally outside Edit mode', () => {
    const { link } = setup();
    const siblingListener = vi.fn();
    link.addEventListener('click', siblingListener);

    link.click();

    expect(siblingListener).toHaveBeenCalledTimes(1);
  });

  it('shows a themed key tooltip on hover in Inspect mode and hides it on leave', () => {
    const { fixture, heading, modeService } = setup();
    modeService.setMode(I18nMode.Inspect);
    fixture.detectChanges();

    heading.dispatchEvent(new MouseEvent('mouseenter'));
    const tooltip = tooltipEl();
    expect(tooltip?.getAttribute('role')).toBe('tooltip');
    expect(tooltip?.hidden).toBe(false);
    expect(tooltip?.textContent).toContain('list.title');
    expect(heading.getAttribute('aria-describedby')).toBe('tv-key-tooltip');
    expect(heading.hasAttribute('title')).toBe(false);

    heading.dispatchEvent(new MouseEvent('mouseleave'));
    expect(tooltip?.hidden).toBe(true);
    expect(heading.hasAttribute('aria-describedby')).toBe(false);
  });

  it('adds a read-only outline in Inspect mode, without intercepting clicks', () => {
    const { fixture, heading, link, modeService, overlay } = setup();
    const siblingListener = vi.fn();
    link.addEventListener('click', siblingListener);

    modeService.setMode(I18nMode.Inspect);
    fixture.detectChanges();

    expect(heading.classList.contains('tv-inspect')).toBe(true);
    expect(heading.hasAttribute('title')).toBe(false);

    link.click();
    expect(siblingListener).toHaveBeenCalledTimes(1);
    expect(overlay.activeKey()).toBeNull();
  });

  // The whole point of a fallback is that it still renders correct-looking text, which is
  // exactly why there'd otherwise be no visible sign a translation is missing for whichever
  // language is actually selected — confirmed live: removing an 'en' key and switching to
  // English still showed the French fallback with no indication anything was missing.
  it('flags a key in QA mode only when it resolves purely through the fallback language', async () => {
    const { fixture, heading, modeService, facade } = setup();
    const provider = TestBed.inject(TranslationProvider) as FakeTranslationProvider;
    provider.seed('list', 'fr', { title: 'Marché' });
    facade.setLanguage('en');
    await facade.loadNamespace('list');

    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();

    expect(heading.classList.contains('tv-qa-fallback')).toBe(true);
    expect(heading.hasAttribute('title')).toBe(false);

    heading.dispatchEvent(new MouseEvent('mouseenter'));
    const tooltip = tooltipEl();
    expect(tooltip?.getAttribute('data-tone')).toBe('qa');
    expect(tooltip?.textContent).toContain('Fallback');
    expect(tooltip?.textContent).toContain('list.title');
    expect(tooltip?.textContent).toContain('No "en" translation');
  });

  it('shows the tooltip on keyboard focus too', () => {
    const { fixture, heading, modeService } = setup();
    modeService.setMode(I18nMode.Inspect);
    fixture.detectChanges();

    heading.dispatchEvent(new FocusEvent('focusin'));

    expect(tooltipEl()?.textContent).toContain('list.title');
    heading.dispatchEvent(new FocusEvent('focusout'));
    expect(tooltipEl()?.hidden).toBe(true);
  });

  it('shows no tooltip on hover in Runtime or Edit mode', () => {
    const { fixture, heading, modeService } = setup();

    heading.dispatchEvent(new MouseEvent('mouseenter'));
    expect(tooltipEl()).toBeNull();

    modeService.setMode(I18nMode.Edit);
    fixture.detectChanges();
    heading.dispatchEvent(new MouseEvent('mouseenter'));
    expect(tooltipEl()).toBeNull();
  });

  it('does not show a tooltip for a QA element that is not flagged', async () => {
    const { fixture, heading, modeService, facade } = setup();
    const provider = TestBed.inject(TranslationProvider) as FakeTranslationProvider;
    provider.seed('list', 'en', { title: 'Market' });
    facade.setLanguage('en');
    await facade.loadNamespace('list');
    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();

    heading.dispatchEvent(new MouseEvent('mouseenter'));

    expect(tooltipEl()).toBeNull();
  });

  it('does not flag a key in QA mode once it resolves directly in the current language', async () => {
    const { fixture, heading, modeService, facade } = setup();
    const provider = TestBed.inject(TranslationProvider) as FakeTranslationProvider;
    provider.seed('list', 'en', { title: 'Market' });
    facade.setLanguage('en');
    await facade.loadNamespace('list');

    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();

    expect(heading.classList.contains('tv-qa-fallback')).toBe(false);
  });

  it('flags an empty current translation as a fallback and a blank one with no fallback as missing', async () => {
    const { fixture, heading, modeService, facade } = setup();
    const provider = TestBed.inject(TranslationProvider) as FakeTranslationProvider;
    provider.seed('list', 'fr', { title: '' });
    provider.seed('list', 'en', { title: 'Market' });
    facade.setLanguage('en');
    await facade.loadNamespace('list');
    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();
    expect(heading.classList.contains('tv-qa-missing')).toBe(false);

    facade.setLanguage('fr');
    await facade.loadNamespace('list');
    fixture.detectChanges();

    // Fallback language equals the current one in this setup, so an empty value is Missing.
    expect(heading.classList.contains('tv-qa-missing')).toBe(true);
    expect(heading.getAttribute('data-qa-severity')).toBe('error');
    heading.dispatchEvent(new MouseEvent('mouseenter'));
    expect(tooltipEl()?.getAttribute('data-tone')).toBe('error');
    expect(tooltipEl()?.textContent).toContain('Missing');
  });

  it('registers issues while QA mode is on and clears them on mode change and destroy', async () => {
    const { fixture, heading, modeService } = setup();
    const registry = TestBed.inject(QaRegistry);

    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();
    expect(registry.entries().map((e) => e.key)).toContain('list.title');
    expect(registry.entries().find((e) => e.element === heading)?.issues[0].type).toBe('missing');

    modeService.setMode(I18nMode.Inspect);
    fixture.detectChanges();
    expect(registry.entries()).toEqual([]);

    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();
    expect(registry.entries().length).toBeGreaterThan(0);
    fixture.destroy();
    expect(registry.entries()).toEqual([]);
  });

  it('clears QA classes and severity when leaving QA mode', () => {
    const { fixture, heading, modeService } = setup();
    modeService.setMode(I18nMode.QA);
    fixture.detectChanges();
    expect(heading.hasAttribute('data-qa-severity')).toBe(true);

    modeService.setMode(I18nMode.Runtime);
    fixture.detectChanges();
    expect(heading.hasAttribute('data-qa-severity')).toBe(false);
    expect(heading.classList.contains('tv-qa-missing')).toBe(false);
  });

  it('injects the default mode styles once the directive is created', () => {
    setup();

    expect(document.getElementById('tv-mode-styles')).not.toBeNull();
  });
});
