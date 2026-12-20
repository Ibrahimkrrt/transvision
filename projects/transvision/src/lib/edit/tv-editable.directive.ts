import {
  CSP_NONCE,
  DOCUMENT,
  Directive,
  ElementRef,
  OnDestroy,
  Renderer2,
  effect,
  inject,
  input,
} from '@angular/core';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from '../mode/i18n-mode.service';
import { QaIssue, checkMessage } from '../qa/qa-checks';
import { QaRegistry } from '../qa/qa-registry';
import { qaTooltipContent } from '../qa/qa-tooltip-content';
import { TRANSLATION_CONFIG } from '../translation-config.token';
import { TranslationFacade } from '../translation-facade';
import { EditOverlayService } from './edit-overlay.service';
import { KeyTooltip, KeyTooltipContent } from './key-tooltip';
import { ensureModeStyles } from './mode-styles';

const MODE_CLASSES = [
  'tv-editable',
  'tv-inspect',
  'tv-qa-fallback',
  'tv-qa-missing',
  'tv-qa-placeholder',
  'tv-qa-plural',
  'tv-qa-untranslated',
] as const;

@Directive({ selector: '[tvEditable]' })
export class TvEditableDirective implements OnDestroy {
  readonly tvEditable = input.required<string>();

  private readonly modeService = inject(I18nModeService);
  private readonly overlay = inject(EditOverlayService);
  private readonly translation = inject(TranslationFacade);
  private readonly config = inject(TRANSLATION_CONFIG);
  private readonly qaRegistry = inject(QaRegistry);
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);

  // A same-element event.stopPropagation() (the old approach: a plain @HostListener('click'))
  // can't beat a sibling directive's own click listener on the same host — e.g. routerLink's.
  // Per the DOM spec, listeners registered directly on the event target run in registration
  // order regardless of capture flag; there is no "at target" phase priority to exploit. The
  // only place that's guaranteed to run first is an ancestor's *capture*-phase listener, since
  // capture descent reaches this element before its own listeners fire at all. Confirmed live:
  // clicking an editable nav link (tvEditable + routerLink on the same <a>) navigated away
  // instead of opening the editor, even though the old handler called stopPropagation().
  private readonly onCapturedClick = (event: MouseEvent): void => {
    if (this.modeService.mode() !== I18nMode.Edit) {
      return;
    }
    if (!this.el.nativeElement.contains(event.target as Node)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.overlay.open(this.tvEditable());
  };

  private readonly tooltip = inject(KeyTooltip);
  private tooltipContent: KeyTooltipContent | null = null;
  private tooltipOpen = false;

  private readonly showTooltip = (): void => {
    if (!this.tooltipContent) {
      return;
    }
    this.tooltipOpen = true;
    this.tooltip.show(this.el.nativeElement, this.tooltipContent);
  };

  private readonly hideTooltip = (): void => {
    this.tooltipOpen = false;
    this.tooltip.hide(this.el.nativeElement);
  };

  constructor() {
    ensureModeStyles(this.document, inject(CSP_NONCE, { optional: true }));
    this.document.addEventListener('click', this.onCapturedClick, true);
    const host = this.el.nativeElement;
    host.addEventListener('mouseenter', this.showTooltip);
    host.addEventListener('focusin', this.showTooltip);
    host.addEventListener('mouseleave', this.hideTooltip);
    host.addEventListener('focusout', this.hideTooltip);

    // Runtime: untouched. Edit: solid outline, click opens the editor (see onCapturedClick).
    // Inspect: read-only — outline + a themed tooltip showing the key, clicks behave
    // normally (no navigation-blocking, unlike Edit). QA: flags a key that's only resolving via
    // the fallback language for whoever is currently viewing it — the element still renders the
    // right text (that's the whole point of a fallback), so there's otherwise no visible sign a
    // translation is missing for the language actually being tested.
    effect(() => {
      const mode = this.modeService.mode();
      const key = this.tvEditable();
      const el = this.el.nativeElement;

      for (const cls of MODE_CLASSES) {
        this.renderer.removeClass(el, cls);
      }
      this.renderer.removeAttribute(el, 'data-key');
      this.renderer.removeAttribute(el, 'data-qa-severity');
      let content: KeyTooltipContent | null = null;
      let qaIssues: QaIssue[] = [];

      if (mode === I18nMode.Edit) {
        this.renderer.addClass(el, 'tv-editable');
        this.renderer.setAttribute(el, 'data-key', key);
      } else if (mode === I18nMode.Inspect) {
        this.renderer.addClass(el, 'tv-inspect');
        this.renderer.setAttribute(el, 'data-key', key);
        content = { tone: 'inspect', label: 'Key', key };
      } else if (mode === I18nMode.QA) {
        const language = this.translation.currentLanguage()();
        const fallbackLanguage = this.config.fallbackLanguage;
        const issues = checkMessage({
          current: this.translation.rawMessage(key, language),
          fallback: this.translation.rawMessage(key, fallbackLanguage),
          language,
          fallbackLanguage,
        });
        qaIssues = issues;
        if (issues.length > 0) {
          for (const issue of issues) {
            this.renderer.addClass(el, `tv-qa-${issue.type}`);
          }
          this.renderer.setAttribute(el, 'data-key', key);
          this.renderer.setAttribute(el, 'data-qa-severity', issues[0].severity);
          content = qaTooltipContent(key, issues);
        }
      }

      this.qaRegistry.set(el, key, qaIssues);

      this.tooltipContent = content;
      // Keep an already visible tooltip in step with the mode and content, or drop it.
      if (this.tooltipOpen) {
        if (content) {
          this.tooltip.show(el, content);
        } else {
          this.hideTooltip();
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.hideTooltip();
    const el = this.el.nativeElement;
    this.qaRegistry.remove(el);
    el.removeEventListener('mouseenter', this.showTooltip);
    el.removeEventListener('focusin', this.showTooltip);
    el.removeEventListener('mouseleave', this.hideTooltip);
    el.removeEventListener('focusout', this.hideTooltip);
    this.document.removeEventListener('click', this.onCapturedClick, true);
  }
}
