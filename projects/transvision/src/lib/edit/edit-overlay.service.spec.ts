import { TestBed } from '@angular/core/testing';
import { EditOverlayService } from './edit-overlay.service';

describe('EditOverlayService', () => {
  function setup() {
    TestBed.configureTestingModule({});
    return TestBed.inject(EditOverlayService);
  }

  it('starts with no active key', () => {
    const service = setup();
    expect(service.activeKey()).toBeNull();
  });

  it('open sets the active key, close clears it', () => {
    const service = setup();
    service.open('list.title');
    expect(service.activeKey()).toBe('list.title');

    service.close();
    expect(service.activeKey()).toBeNull();
  });
});
