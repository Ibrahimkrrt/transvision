import { formatMessage } from './message-formatter';

describe('formatMessage', () => {
  it('interpolates a plain named parameter', () => {
    const result = formatMessage('Bonjour {name}', { name: 'Alex' }, 'fr');
    expect(result).toBe('Bonjour Alex');
  });

  it('interpolates multiple named parameters', () => {
    const result = formatMessage('{greeting}, {name}!', { greeting: 'Salut', name: 'Alex' }, 'fr');
    expect(result).toBe('Salut, Alex!');
  });

  it('resolves the French plural "one" branch at count 0', () => {
    const result = formatMessage(
      '{count, plural, one {# article} other {# articles}}',
      { count: 0 },
      'fr',
    );
    expect(result).toBe('0 article');
  });

  it('resolves the French plural "one" branch at count 1', () => {
    const result = formatMessage(
      '{count, plural, one {# article} other {# articles}}',
      { count: 1 },
      'fr',
    );
    expect(result).toBe('1 article');
  });

  it('resolves the French plural "other" branch at count 2+', () => {
    const result = formatMessage(
      '{count, plural, one {# article} other {# articles}}',
      { count: 5 },
      'fr',
    );
    expect(result).toBe('5 articles');
  });

  it('mixes plain interpolation before and after a plural block', () => {
    const result = formatMessage(
      '{name} a {count, plural, one {# article} other {# articles}} au panier',
      { name: 'Alex', count: 3 },
      'fr',
    );
    expect(result).toBe('Alex a 3 articles au panier');
  });

  it('throws when a plural block has no "other" clause', () => {
    expect(() => formatMessage('{count, plural, one {# article}}', { count: 5 }, 'fr')).toThrow();
  });
});
