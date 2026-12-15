import { Component, inject, OnInit, signal } from '@angular/core';
import {
  DevtoolsButtonComponent,
  EditOverlayComponent,
  TranslationFacade,
  TvEditableDirective,
} from 'transvision';

@Component({
  selector: 'app-root',
  imports: [DevtoolsButtonComponent, EditOverlayComponent, TvEditableDirective],
  template: `
    <main>
      <p class="hint">Click the floating dev tools button to inspect, QA and edit messages.</p>

      <nav aria-label="Language">
        @for (lang of t.availableLanguages(); track lang) {
          <button
            type="button"
            [class.active]="lang === t.currentLanguage()()"
            (click)="switchLanguage(lang)"
          >
            {{ lang }}
          </button>
        }
      </nav>

      <h1 [tvEditable]="'home.title'">{{ t.translate('home.title') }}</h1>
      <p [tvEditable]="'home.greeting'">{{ t.translate('home.greeting', { name: 'Ada' }) }}</p>
      <p [tvEditable]="'home.tagline'">{{ t.translate('home.tagline') }}</p>

      <div class="stepper">
        <button
          type="button"
          aria-label="Decrease count"
          (click)="count.set(count() - 1)"
          [disabled]="count() <= 0"
        >
          -
        </button>
        <span [tvEditable]="'cart.items'">{{ t.translate('cart.items', { count: count() }) }}</span>
        <button type="button" aria-label="Increase count" (click)="count.set(count() + 1)">
          +
        </button>
      </div>
    </main>

    <tv-devtools-button />
    <tv-edit-overlay />
  `,
  styles: `
    main {
      font-family: system-ui, sans-serif;
      max-width: 36rem;
      margin: 2rem auto;
      padding: 0 1rem;
    }
    .hint {
      color: #555;
      font-size: 0.9rem;
    }
    nav {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    button {
      padding: 0.25rem 0.75rem;
      cursor: pointer;
    }
    button.active {
      font-weight: bold;
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
  `,
})
export class App implements OnInit {
  protected readonly t = inject(TranslationFacade);
  protected readonly count = signal(1);

  ngOnInit(): void {
    void this.t.loadNamespace('home');
    void this.t.loadNamespace('cart');
  }

  protected async switchLanguage(lang: string): Promise<void> {
    this.t.setLanguage(lang);
    await this.t.loadNamespace('home');
    await this.t.loadNamespace('cart');
  }
}
