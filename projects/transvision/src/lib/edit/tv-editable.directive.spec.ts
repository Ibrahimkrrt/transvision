import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FakeTranslationProvider } from 'transvision/testing';
import { I18nMode } from '../models/i18n-mode';
import { TranslationConfig } from '../models/translation-config';
import { TranslationProvider } from '../models/translation-provider';
import { I18nModeService } from '../mode/i18n-mode.service';
import { TRANSLATION_CONFIG } from '../translation-config.token';
import { TranslationFacade } from '../translation-facade';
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

  it('adds a read-only outline and title tooltip in Inspect mode, without intercepting clicks', () => {
    const { fixture, heading, link, modeService, overlay } = setup();
    const siblingListener = vi.fn();
    link.addEventListener('click', siblingListener);

    modeService.setMode(I18nMode.Inspect);
    fixture.detectChanges();

    expect(heading.classList.contains('tv-inspect')).toBe(true);
    expect(heading.getAttribute('title')).toBe('list.title');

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
    expect(heading.getAttribute('title')).toContain('list.title');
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

  it('injects the default mode styles once the directive is created', () => {
    setup();

    expect(document.getElementById('tv-mode-styles')).not.toBeNull();
  });
});
