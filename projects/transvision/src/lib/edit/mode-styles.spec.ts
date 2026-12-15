import { ensureModeStyles, MODE_STYLES_ID } from './mode-styles';

describe('ensureModeStyles', () => {
  afterEach(() => {
    document.getElementById(MODE_STYLES_ID)?.remove();
  });

  it('injects the style element once', () => {
    ensureModeStyles(document);
    ensureModeStyles(document);

    expect(document.querySelectorAll(`#${MODE_STYLES_ID}`).length).toBe(1);
    expect(document.getElementById(MODE_STYLES_ID)?.textContent).toContain('--tv-inspect');
  });

  it('applies the CSP nonce when given', () => {
    ensureModeStyles(document, 'abc123');

    expect(document.getElementById(MODE_STYLES_ID)?.getAttribute('nonce')).toBe('abc123');
  });

  it('omits the nonce attribute when none is given', () => {
    ensureModeStyles(document);

    expect(document.getElementById(MODE_STYLES_ID)?.hasAttribute('nonce')).toBe(false);
  });
});
