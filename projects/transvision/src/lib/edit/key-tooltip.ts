import { Injectable } from '@angular/core';

export type KeyTooltipTone = 'inspect' | 'qa' | 'error' | 'info';

export interface KeyTooltipIssue {
  label: string;
  detail: string;
  tone: KeyTooltipTone;
}

export interface KeyTooltipContent {
  tone: KeyTooltipTone;
  label: string;
  key: string;
  detail?: string;
  // When present, the tooltip shows the key once and one row per issue instead of label and detail.
  issues?: KeyTooltipIssue[];
}

export const KEY_TOOLTIP_ID = 'tv-key-tooltip';

const GAP = 8;
const MARGIN = 8;
const ARROW_INSET = 14;

// One shared, lazily created tooltip element for every [tvEditable] host. Built with DOM APIs and
// textContent only, so a translation key can never inject markup.
@Injectable({ providedIn: 'root' })
export class KeyTooltip {
  private element: HTMLElement | null = null;
  private labelEl: HTMLElement | null = null;
  private keyEl: HTMLElement | null = null;
  private detailEl: HTMLElement | null = null;
  private issuesEl: HTMLElement | null = null;
  private target: HTMLElement | null = null;
  private listening = false;

  private readonly dismiss = (): void => this.hide();
  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.hide();
    }
  };

  show(target: HTMLElement, content: KeyTooltipContent): void {
    const element = this.ensureElement(target.ownerDocument);
    if (!element) {
      return;
    }
    if (this.target && this.target !== target) {
      this.clearDescribedBy(this.target);
    }
    this.target = target;

    element.dataset['tone'] = content.tone;
    const issues = content.issues ?? [];
    const withIssues = issues.length > 0;
    this.labelEl!.textContent = content.label;
    this.labelEl!.hidden = withIssues;
    this.keyEl!.textContent = content.key;
    this.detailEl!.textContent = content.detail ?? '';
    this.detailEl!.hidden = withIssues || !content.detail;
    this.renderIssues(element.ownerDocument, issues);
    element.hidden = false;

    this.addDescribedBy(target);
    this.position(target, element);
    this.listen(target.ownerDocument.defaultView);
  }

  hide(target?: HTMLElement): void {
    if (!this.element || !this.target || (target && target !== this.target)) {
      return;
    }
    this.clearDescribedBy(this.target);
    this.target = null;
    this.element.hidden = true;
    this.unlisten();
  }

  private ensureElement(doc: Document): HTMLElement | null {
    if (this.element && this.element.isConnected) {
      return this.element;
    }
    if (!doc.body) {
      return null;
    }
    const element = doc.createElement('div');
    element.id = KEY_TOOLTIP_ID;
    element.className = 'tv-tooltip';
    element.setAttribute('role', 'tooltip');
    element.hidden = true;

    this.labelEl = doc.createElement('span');
    this.labelEl.className = 'tv-tooltip__label';
    this.keyEl = doc.createElement('code');
    this.keyEl.className = 'tv-tooltip__key';
    this.detailEl = doc.createElement('span');
    this.detailEl.className = 'tv-tooltip__detail';
    this.issuesEl = doc.createElement('div');
    this.issuesEl.className = 'tv-tooltip__issues';
    this.issuesEl.hidden = true;
    element.append(this.labelEl, this.keyEl, this.detailEl, this.issuesEl);

    doc.body.appendChild(element);
    this.element = element;
    return element;
  }

  private renderIssues(doc: Document, issues: KeyTooltipIssue[]): void {
    const container = this.issuesEl!;
    container.replaceChildren();
    container.hidden = issues.length === 0;
    for (const issue of issues) {
      const row = doc.createElement('div');
      row.className = 'tv-tooltip__issue';
      row.dataset['tone'] = issue.tone;
      const label = doc.createElement('span');
      label.className = 'tv-tooltip__issue-label';
      label.textContent = issue.label;
      const detail = doc.createElement('span');
      detail.className = 'tv-tooltip__issue-detail';
      detail.textContent = issue.detail;
      row.append(label, detail);
      container.appendChild(row);
    }
  }

  private position(target: HTMLElement, element: HTMLElement): void {
    const view = target.ownerDocument.defaultView;
    const viewportWidth = view?.innerWidth ?? 0;
    const rect = target.getBoundingClientRect();
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const centre = rect.left + rect.width / 2;

    const placeBelow = rect.top - GAP - height < MARGIN;
    const top = placeBelow ? rect.bottom + GAP : rect.top - GAP - height;

    const maxLeft = Math.max(MARGIN, viewportWidth - width - MARGIN);
    const left = Math.min(Math.max(centre - width / 2, MARGIN), maxLeft);
    const arrowX = Math.min(
      Math.max(centre - left, ARROW_INSET),
      Math.max(ARROW_INSET, width - ARROW_INSET),
    );

    element.dataset['placement'] = placeBelow ? 'bottom' : 'top';
    element.style.top = `${Math.round(top)}px`;
    element.style.left = `${Math.round(left)}px`;
    element.style.setProperty('--tv-tooltip-arrow-x', `${Math.round(arrowX)}px`);
  }

  private addDescribedBy(target: HTMLElement): void {
    const ids = (target.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (!ids.includes(KEY_TOOLTIP_ID)) {
      ids.push(KEY_TOOLTIP_ID);
    }
    target.setAttribute('aria-describedby', ids.join(' '));
  }

  private clearDescribedBy(target: HTMLElement): void {
    const ids = (target.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((id) => id && id !== KEY_TOOLTIP_ID);
    if (ids.length) {
      target.setAttribute('aria-describedby', ids.join(' '));
    } else {
      target.removeAttribute('aria-describedby');
    }
  }

  private listen(view: Window | null): void {
    if (this.listening || !view) {
      return;
    }
    view.addEventListener('scroll', this.dismiss, true);
    view.addEventListener('resize', this.dismiss);
    view.addEventListener('keydown', this.onKeydown);
    this.listening = true;
  }

  private unlisten(): void {
    const view = this.element?.ownerDocument.defaultView;
    if (!this.listening || !view) {
      return;
    }
    view.removeEventListener('scroll', this.dismiss, true);
    view.removeEventListener('resize', this.dismiss);
    view.removeEventListener('keydown', this.onKeydown);
    this.listening = false;
  }
}
