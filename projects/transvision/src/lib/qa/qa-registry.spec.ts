import { TestBed } from '@angular/core/testing';
import { QaIssue } from './qa-checks';
import { QaRegistry } from './qa-registry';

const issue: QaIssue = { type: 'missing', severity: 'error', label: 'Missing', detail: 'x' };

describe('QaRegistry', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function element(): HTMLElement {
    const el = document.createElement('p');
    document.body.appendChild(el);
    return el;
  }

  it('stores entries by element and replaces them on a second set', () => {
    const registry = TestBed.inject(QaRegistry);
    const a = element();
    registry.set(a, 'k.a', [issue]);
    registry.set(a, 'k.b', [issue, issue]);

    expect(registry.entries()).toHaveLength(1);
    expect(registry.entries()[0]).toMatchObject({ element: a, key: 'k.b' });
    expect(registry.entries()[0].issues).toHaveLength(2);
  });

  it('removes the entry when set with no issues', () => {
    const registry = TestBed.inject(QaRegistry);
    const a = element();
    registry.set(a, 'k.a', [issue]);
    registry.set(a, 'k.a', []);

    expect(registry.entries()).toEqual([]);
  });

  it('remove drops an entry and ignores unknown elements', () => {
    const registry = TestBed.inject(QaRegistry);
    const a = element();
    registry.set(a, 'k.a', [issue]);
    registry.remove(element());
    expect(registry.entries()).toHaveLength(1);
    registry.remove(a);
    expect(registry.entries()).toEqual([]);
  });

  it('sorts entries in document order regardless of insertion order', () => {
    const registry = TestBed.inject(QaRegistry);
    const first = element();
    const second = element();
    const third = element();
    registry.set(third, 'k.3', [issue]);
    registry.set(first, 'k.1', [issue]);
    registry.set(second, 'k.2', [issue]);

    expect(registry.entries().map((entry) => entry.key)).toEqual(['k.1', 'k.2', 'k.3']);
  });
});
