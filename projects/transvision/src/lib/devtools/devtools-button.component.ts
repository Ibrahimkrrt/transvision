import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  OnDestroy,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from '../mode/i18n-mode.service';
import { KeyTooltip } from '../edit/key-tooltip';
import { QaSeverity } from '../qa/qa-checks';
import { QaEntry, QaRegistry } from '../qa/qa-registry';
import { qaTooltipContent } from '../qa/qa-tooltip-content';
import { TranslationFacade } from '../translation-facade';

const MODE_LABELS: Record<I18nMode, string> = {
  [I18nMode.Runtime]: 'Runtime',
  [I18nMode.Inspect]: 'Inspect',
  [I18nMode.Edit]: 'Edit',
  [I18nMode.QA]: 'QA',
};

const SEVERITY_RANK: Record<QaSeverity, number> = { error: 0, warning: 1, info: 2 };
const PULSE_MS = 1200;

interface QaChip {
  type: string;
  label: string;
  severity: QaSeverity;
  count: number;
}

@Component({
  selector: 'tv-devtools-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './devtools-button.component.html',
  styleUrl: './devtools-button.component.scss',
})
export class DevtoolsButtonComponent implements OnDestroy {
  protected readonly isDevMode = isDevMode;
  protected readonly modes = Object.values(I18nMode);
  protected readonly labels = MODE_LABELS;
  protected readonly runtimeMode = I18nMode.Runtime;
  protected readonly modeService = inject(I18nModeService);
  protected readonly t = inject(TranslationFacade);
  protected readonly expanded = signal(false);
  private readonly qaRegistry = inject(QaRegistry);
  private readonly tooltip = inject(KeyTooltip);
  private readonly qaList = viewChild<ElementRef<HTMLElement>>('qaList');
  private readonly currentIndex = signal(-1);
  private pulsed: HTMLElement | null = null;
  private pulseTimer: ReturnType<typeof setTimeout> | undefined;
  private frame: number | undefined;

  protected readonly isQa = computed(() => this.modeService.mode() === I18nMode.QA);
  protected readonly qaEntries = this.qaRegistry.entries;
  // The current entry, or -1 when none is selected or it has been removed from the page.
  protected readonly current = computed(() => {
    const index = this.currentIndex();
    return index >= 0 && index < this.qaEntries().length ? index : -1;
  });
  protected readonly qaChips = computed<QaChip[]>(() => {
    const chips = new Map<string, QaChip>();
    for (const entry of this.qaEntries()) {
      for (const issue of entry.issues) {
        const chip = chips.get(issue.type);
        if (chip) {
          chip.count++;
        } else {
          chips.set(issue.type, {
            type: issue.type,
            label: issue.label.replace(/\?$/, ''),
            severity: issue.severity,
            count: 1,
          });
        }
      }
    }
    return [...chips.values()].sort(
      (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
    );
  });
  protected readonly qaSummary = computed(() => {
    const count = this.qaEntries().length;
    if (count === 0) {
      return 'No issues on this page.';
    }
    return `${count} ${count === 1 ? 'element has' : 'elements have'} issues.`;
  });
  protected readonly position = computed(() => {
    const total = this.qaEntries().length;
    const current = this.current();
    return current < 0 ? `- / ${total}` : `${current + 1} / ${total}`;
  });
  private readonly toggle = viewChild<ElementRef<HTMLButtonElement>>('toggle');

  protected readonly hint = computed(() => {
    switch (this.modeService.mode()) {
      case I18nMode.Inspect:
        return 'Dashed outlines mark translated text. Hover one to see its key.';
      case I18nMode.Edit:
        return 'Click an outlined message to edit it.';
      case I18nMode.QA:
        return 'Underlines mark translation issues. Hover one for details.';
      default:
        return 'No marks. The page as your users see it.';
    }
  });

  protected toggleExpanded(): void {
    this.expanded.update((value) => !value);
  }

  protected selectMode(mode: I18nMode): void {
    this.modeService.setMode(mode);
  }

  protected topIssue(entry: QaEntry): string {
    return entry.issues[0].label;
  }

  protected entryName(entry: QaEntry): string {
    const extra = entry.issues.length - 1;
    return `${entry.key}: ${entry.issues[0].label}${extra > 0 ? ` and ${extra} more` : ''}`;
  }

  protected next(): void {
    const total = this.qaEntries().length;
    if (total > 0) {
      this.goTo((this.current() + 1) % total);
    }
  }

  protected goTo(index: number): void {
    const entries = this.qaEntries();
    if (entries.length === 0) {
      return;
    }
    const clamped = Math.min(Math.max(index, 0), entries.length - 1);
    const entry = entries[clamped];
    this.currentIndex.set(clamped);

    this.scrollListTo(clamped);
    entry.element.scrollIntoView({ block: 'center', behavior: 'instant' });
    this.pulse(entry.element);

    // Scrolling makes the tooltip hide itself, and the scroll events fire before the next frame.
    if (this.frame !== undefined) {
      cancelAnimationFrame(this.frame);
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = undefined;
      if (entry.element.isConnected) {
        this.tooltip.show(entry.element, qaTooltipContent(entry.key, entry.issues));
      }
    });
  }

  private scrollListTo(index: number): void {
    const list = this.qaList()?.nativeElement;
    const item = list?.children[index] as HTMLElement | undefined;
    if (!list || !item) {
      return;
    }
    if (item.offsetTop < list.scrollTop) {
      list.scrollTop = item.offsetTop;
    } else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
    }
  }

  private pulse(element: HTMLElement): void {
    this.clearPulse();
    element.classList.add('tv-qa-pulse');
    this.pulsed = element;
    this.pulseTimer = setTimeout(() => this.clearPulse(), PULSE_MS);
  }

  private clearPulse(): void {
    clearTimeout(this.pulseTimer);
    this.pulsed?.classList.remove('tv-qa-pulse');
    this.pulsed = null;
  }

  ngOnDestroy(): void {
    this.clearPulse();
    if (this.frame !== undefined) {
      cancelAnimationFrame(this.frame);
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.expanded()) {
      this.expanded.set(false);
      this.toggle()?.nativeElement.focus();
    }
  }
}
