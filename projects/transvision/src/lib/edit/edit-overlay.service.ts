import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class EditOverlayService {
  private readonly activeKeySignal = signal<string | null>(null);
  readonly activeKey = this.activeKeySignal.asReadonly();

  open(key: string): void {
    this.activeKeySignal.set(key);
  }

  close(): void {
    this.activeKeySignal.set(null);
  }
}
