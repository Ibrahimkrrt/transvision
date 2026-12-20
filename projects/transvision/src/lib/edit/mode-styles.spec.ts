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

  it('defines the QA severity variables, marks and tooltip tones', () => {
    ensureModeStyles(document);
    const css = document.getElementById(MODE_STYLES_ID)?.textContent ?? '';

    expect(css).toContain('--tv-qa-error: #e5484d');
    expect(css).toContain('--tv-qa-info: #9aa3b8');
    expect(css).toContain("[data-qa-severity='error']");
    expect(css).toContain("[data-qa-severity='info']");
    expect(css).toContain("data-tone='error'");
    expect(css).toContain("data-tone='info'");
  });
});
