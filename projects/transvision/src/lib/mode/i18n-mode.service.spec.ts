import { TestBed } from '@angular/core/testing';
import { I18nMode } from '../models/i18n-mode';
import { I18nModeService } from './i18n-mode.service';

describe('I18nModeService', () => {
  function setup() {
    TestBed.configureTestingModule({});
    return TestBed.inject(I18nModeService);
  }

  it('starts in Runtime mode', () => {
    const service = setup();
    expect(service.mode()).toBe(I18nMode.Runtime);
  });

  it('switches mode through a single setMode call', () => {
    const service = setup();
    service.setMode(I18nMode.Inspect);
    expect(service.mode()).toBe(I18nMode.Inspect);
  });
});
