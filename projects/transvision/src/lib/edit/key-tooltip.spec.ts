import { TestBed } from '@angular/core/testing';
import { KeyTooltip } from './key-tooltip';

function targetAt(top: number, left = 100): HTMLElement {
  const el = document.createElement('button');
  el.setAttribute('aria-describedby', 'other');
  document.body.appendChild(el);
  el.getBoundingClientRect = () =>
    ({ top, bottom: top + 20, left, right: left + 60, width: 60, height: 20 }) as DOMRect;
  return el;
}

describe('KeyTooltip', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('places the tooltip below when there is no room above', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    const target = targetAt(2);

    tooltip.show(target, { tone: 'inspect', label: 'Key', key: 'a.b' });

    const el = document.getElementById('tv-key-tooltip')!;
    expect(el.dataset['placement']).toBe('bottom');
    expect(el.style.top).toBe('30px');
  });

  it('places the tooltip above when there is room', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    tooltip.show(targetAt(400), { tone: 'inspect', label: 'Key', key: 'a.b' });

    expect(document.getElementById('tv-key-tooltip')!.dataset['placement']).toBe('top');
  });

  it('renders content as text, never markup', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    tooltip.show(targetAt(100), { tone: 'inspect', label: 'Key', key: '<img src=x>' });

    const el = document.getElementById('tv-key-tooltip')!;
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('<img src=x>');
  });

  it('renders one row per issue with its tone, and the key once', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    tooltip.show(targetAt(100), {
      tone: 'error',
      label: 'Missing',
      key: 'a.b',
      issues: [
        { label: 'Missing', detail: 'No translation in "fr" or "en".', tone: 'error' },
        { label: 'Untranslated?', detail: 'Same text as "en".', tone: 'info' },
      ],
    });

    const el = document.getElementById('tv-key-tooltip')!;
    expect(el.dataset['tone']).toBe('error');
    const rows = el.querySelectorAll<HTMLElement>('.tv-tooltip__issue');
    expect(rows).toHaveLength(2);
    expect(rows[0].dataset['tone']).toBe('error');
    expect(rows[1].dataset['tone']).toBe('info');
    expect(rows[1].textContent).toContain('Same text as "en".');
    expect(el.textContent?.split('a.b').length).toBe(2);
    expect(el.querySelector<HTMLElement>('.tv-tooltip__label')!.hidden).toBe(true);
  });

  it('renders issue text as text, never markup, and clears rows on the next show', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    const target = targetAt(100);
    tooltip.show(target, {
      tone: 'qa',
      label: 'x',
      key: 'k',
      issues: [{ label: '<b>x</b>', detail: '<i>y</i>', tone: 'qa' }],
    });
    const el = document.getElementById('tv-key-tooltip')!;
    expect(el.querySelector('b, i')).toBeNull();

    tooltip.show(target, { tone: 'inspect', label: 'Key', key: 'k' });
    expect(el.querySelectorAll('.tv-tooltip__issue')).toHaveLength(0);
    expect(el.querySelector<HTMLElement>('.tv-tooltip__label')!.hidden).toBe(false);
  });

  it('appends and restores aria-describedby, and ignores hide for another target', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    const target = targetAt(100);
    tooltip.show(target, { tone: 'inspect', label: 'Key', key: 'k' });
    expect(target.getAttribute('aria-describedby')).toBe('other tv-key-tooltip');

    tooltip.hide(document.createElement('div'));
    expect(document.getElementById('tv-key-tooltip')!.hidden).toBe(false);

    tooltip.hide(target);
    expect(target.getAttribute('aria-describedby')).toBe('other');
  });

  it('hides on Escape', () => {
    const tooltip = TestBed.inject(KeyTooltip);
    tooltip.show(targetAt(100), { tone: 'inspect', label: 'Key', key: 'k' });

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(document.getElementById('tv-key-tooltip')!.hidden).toBe(true);
  });
});
