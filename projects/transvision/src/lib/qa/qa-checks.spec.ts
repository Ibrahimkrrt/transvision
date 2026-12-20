import { QaIssueType, checkMessage } from './qa-checks';

function types(input: Parameters<typeof checkMessage>[0]): QaIssueType[] {
  return checkMessage(input).map((issue) => issue.type);
}

const base = { language: 'fr', fallbackLanguage: 'en' };

describe('checkMessage', () => {
  describe('missing', () => {
    it('flags a key absent in both languages as an error', () => {
      const [issue] = checkMessage({ ...base });
      expect(issue).toEqual({
        type: 'missing',
        severity: 'error',
        label: 'Missing',
        detail: 'No translation in "fr" or "en".',
      });
    });

    it('treats empty and whitespace-only values as absent', () => {
      expect(types({ ...base, current: '', fallback: '  \n' })).toEqual(['missing']);
    });

    it('does not flag when the fallback has text', () => {
      expect(types({ ...base, fallback: 'Hello' })).not.toContain('missing');
    });

    it('does not flag when the current language has text', () => {
      expect(types({ ...base, current: 'Bonjour' })).toEqual([]);
    });
  });

  describe('fallback', () => {
    it('flags an absent current value and says no translation exists', () => {
      const [issue] = checkMessage({ ...base, fallback: 'Hello' });
      expect(issue).toMatchObject({
        type: 'fallback',
        severity: 'warning',
        label: 'Fallback',
        detail: 'No "fr" translation, showing the fallback.',
      });
    });

    it('says the translation is empty when the value is an empty string', () => {
      const [issue] = checkMessage({ ...base, current: '', fallback: 'Hello' });
      expect(issue.detail).toBe('"fr" translation is empty, showing the fallback.');
    });

    it('treats whitespace-only like empty', () => {
      const [issue] = checkMessage({ ...base, current: '   ', fallback: 'Hello' });
      expect(issue.type).toBe('fallback');
      expect(issue.detail).toContain('is empty');
    });

    it('does not flag when the current language has text', () => {
      expect(types({ ...base, current: 'Bonjour', fallback: 'Hello' })).toEqual([]);
    });
  });

  describe('language equals the fallback language', () => {
    const same = { language: 'en', fallbackLanguage: 'en' };

    it('only Missing can apply', () => {
      expect(types({ ...same })).toEqual(['missing']);
    });

    it('does not report fallback, untranslated, placeholder or plural issues', () => {
      expect(
        types({
          ...same,
          current: 'Hi {a}',
          fallback: 'Hi {a}',
        }),
      ).toEqual([]);
      expect(
        types({ ...same, current: '{n, plural, one {x}}', fallback: '{n, plural, one {x}}' }),
      ).toEqual([]);
    });
  });

  describe('placeholder', () => {
    it('flags a missing placeholder', () => {
      const issues = checkMessage({ ...base, current: 'Bonjour', fallback: 'Hello {name}' });
      expect(issues).toEqual([
        {
          type: 'placeholder',
          severity: 'error',
          label: 'Placeholders',
          detail: 'Missing {name}. Compared with "en".',
        },
      ]);
    });

    it('flags an unexpected placeholder', () => {
      const [issue] = checkMessage({ ...base, current: 'Salut {foo}', fallback: 'Hello' });
      expect(issue.detail).toBe('Unexpected {foo}. Compared with "en".');
    });

    it('reports both directions together', () => {
      const [issue] = checkMessage({ ...base, current: 'Salut {foo}', fallback: 'Hello {name}' });
      expect(issue.detail).toBe('Missing {name}. Unexpected {foo}. Compared with "en".');
    });

    it('does not flag matching placeholders in any order', () => {
      expect(types({ ...base, current: '{b} et {a}', fallback: '{a} and {b}' })).toEqual([]);
    });

    it('counts a plural argument as a placeholder', () => {
      const issues = checkMessage({
        ...base,
        current: 'Un article',
        fallback: '{count, plural, one {# item} other {# items}}',
      });
      expect(issues.map((i) => i.type)).toEqual(['placeholder']);
      expect(issues[0].detail).toContain('Missing {count}.');
    });

    it('finds arguments nested inside plural clauses', () => {
      const issues = checkMessage({
        ...base,
        current: '{count, plural, one {# article} other {# articles}}',
        fallback: '{count, plural, one {{name} has # item} other {{name} has # items}}',
      });
      expect(issues).toHaveLength(1);
      expect(issues[0].detail).toBe('Missing {name}. Compared with "en".');
    });

    it('is skipped when either side has no text', () => {
      expect(types({ ...base, current: '', fallback: 'Hello {name}' })).toEqual(['fallback']);
    });

    it('does not throw on an unbalanced brace', () => {
      expect(() =>
        checkMessage({ ...base, current: 'Salut {name', fallback: 'Hi {name}' }),
      ).not.toThrow();
    });
  });

  describe('plural', () => {
    const enPlural = '{count, plural, one {# item} other {# items}}';

    it('flags Polish missing few and many', () => {
      const [issue] = checkMessage({
        language: 'pl',
        fallbackLanguage: 'en',
        current: '{count, plural, one {# rzecz} other {# rzeczy}}',
        fallback: enPlural,
      });
      expect(issue).toEqual({
        type: 'plural',
        severity: 'warning',
        label: 'Plural forms',
        detail: 'Missing "few", "many" for "pl".',
      });
    });

    it('does not flag a complete Polish message', () => {
      expect(
        types({
          language: 'pl',
          fallbackLanguage: 'en',
          current: '{count, plural, one {a} few {b} many {c} other {d}}',
          fallback: enPlural,
        }),
      ).toEqual([]);
    });

    it('does not flag French with one and other only', () => {
      expect(
        types({
          ...base,
          current: '{count, plural, one {# article} other {# articles}}',
          fallback: enPlural,
        }),
      ).toEqual([]);
    });

    it('skips unsupported language codes such as jp', () => {
      expect(
        types({
          language: 'jp',
          fallbackLanguage: 'en',
          current: '{count, plural, other {# 個}}',
          fallback: enPlural,
        }),
      ).toEqual([]);
    });

    it('ignores messages without a plural block', () => {
      expect(
        types({ language: 'pl', fallbackLanguage: 'en', current: 'Cześć', fallback: 'Hi' }),
      ).toEqual([]);
    });

    it('checks plural blocks nested in other clauses', () => {
      const issues = checkMessage({
        language: 'pl',
        fallbackLanguage: 'en',
        current: '{a, plural, one {x} few {y} many {z} other {{b, plural, one {q} other {r}}}}',
        fallback: '{a, plural, one {x} other {{b, plural, one {q} other {r}}}}',
      });
      expect(issues.map((i) => i.type)).toEqual(['plural']);
      expect(issues[0].detail).toBe('Missing "few", "many" for "pl".');
    });
  });

  describe('untranslated', () => {
    it('flags identical text as info', () => {
      const [issue] = checkMessage({ ...base, current: 'Menu', fallback: 'Menu' });
      expect(issue).toEqual({
        type: 'untranslated',
        severity: 'info',
        label: 'Untranslated?',
        detail: 'Same text as "en".',
      });
    });

    it('ignores surrounding whitespace when comparing', () => {
      expect(types({ ...base, current: ' Menu ', fallback: 'Menu' })).toEqual(['untranslated']);
    });

    it('does not flag different text', () => {
      expect(types({ ...base, current: 'Carte', fallback: 'Menu' })).toEqual([]);
    });
  });

  it('sorts issues by severity, errors first', () => {
    const issues = checkMessage({
      language: 'pl',
      fallbackLanguage: 'en',
      current: '{n, plural, one {a} other {b}} {x}',
      fallback: '{n, plural, one {a} other {b}} {x} {y}',
    });
    expect(issues.map((i) => i.severity)).toEqual(['error', 'warning']);
  });
});
