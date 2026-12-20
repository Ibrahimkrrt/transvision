import { Injectable, computed, signal, untracked } from '@angular/core';
import { QaIssue } from './qa-checks';

export interface QaEntry {
  element: HTMLElement;
  key: string;
  issues: QaIssue[];
}

// Root registry of the QA issues currently flagged on the page. Each [tvEditable] reports into it
// while QA mode is on and removes itself when the mode changes or the element is destroyed.
@Injectable({ providedIn: 'root' })
export class QaRegistry {
  private readonly byElement = signal<ReadonlyMap<HTMLElement, QaEntry>>(new Map());

  // Entries in document order.
  readonly entries = computed<QaEntry[]>(() =>
    [...this.byElement().values()].sort((a, b) => {
      if (a.element === b.element) {
        return 0;
      }
      const position = a.element.compareDocumentPosition(b.element);
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
        return -1;
      }
      if (position & Node.DOCUMENT_POSITION_PRECEDING) {
        return 1;
      }
      return 0;
    }),
  );

  set(element: HTMLElement, key: string, issues: QaIssue[]): void {
    if (issues.length === 0) {
      this.remove(element);
      return;
    }
    this.byElement.update((current) => new Map(current).set(element, { element, key, issues }));
  }

  remove(element: HTMLElement): void {
    // untracked: the directive calls this from an effect, which must not subscribe to the registry.
    if (!untracked(() => this.byElement().has(element))) {
      return;
    }
    this.byElement.update((current) => {
      const next = new Map(current);
      next.delete(element);
      return next;
    });
  }
}
