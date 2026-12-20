import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  DevtoolsButtonComponent,
  EditOverlayComponent,
  TranslationFacade,
  TvEditableDirective,
} from 'transvision';

const NAMESPACES = ['common', 'landing', 'shop'] as const;

interface Bag {
  readonly id: 'bag1' | 'bag2' | 'bag3';
  readonly price: number;
}

@Component({
  selector: 'app-root',
  imports: [DevtoolsButtonComponent, EditOverlayComponent, TvEditableDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly t = inject(TranslationFacade);

  protected readonly bags: readonly Bag[] = [
    { id: 'bag1', price: 11 },
    { id: 'bag2', price: 13.5 },
    { id: 'bag3', price: 12 },
  ];
  protected readonly features = ['f1', 'f2', 'f3', 'f4'] as const;

  protected readonly quantities = signal<Record<string, number>>({ bag1: 1, bag2: 0, bag3: 0 });
  protected readonly totalCount = computed(() =>
    Object.values(this.quantities()).reduce((sum, n) => sum + n, 0),
  );
  protected readonly totalPrice = computed(() =>
    this.bags.reduce((sum, bag) => sum + bag.price * (this.quantities()[bag.id] ?? 0), 0),
  );

  ngOnInit(): void {
    void this.loadAll();
  }

  protected async switchLanguage(lang: string): Promise<void> {
    this.t.setLanguage(lang);
    await this.loadAll();
  }

  protected change(id: string, delta: number): void {
    this.quantities.update((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + delta) }));
  }

  protected money(amount: number): string {
    const lang = this.t.currentLanguage()();
    // The demo shows jp and ch; Intl needs the real locale codes.
    const locale = ({ jp: 'ja', ch: 'zh' } as Record<string, string>)[lang] ?? lang;
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  }

  private async loadAll(): Promise<void> {
    await Promise.all(NAMESPACES.map((ns) => this.t.loadNamespace(ns)));
  }
}
