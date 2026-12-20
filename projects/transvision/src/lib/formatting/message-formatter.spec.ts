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

  const itemsPlural = '{count, plural, one {# item} other {# items}}';

  it('renders an empty string when the plural param is missing', () => {
    expect(formatMessage(itemsPlural, {}, 'en')).toBe('');
    expect(formatMessage(itemsPlural, undefined, 'en')).toBe('');
  });

  it('keeps the surrounding text when the plural param is missing', () => {
    expect(formatMessage(`Cart: ${itemsPlural}!`, undefined, 'en')).toBe('Cart: !');
  });

  it('renders an empty string when the plural param is null', () => {
    expect(formatMessage(itemsPlural, { count: null }, 'en')).toBe('');
  });

  it('renders an empty string when the plural param is not numeric', () => {
    expect(formatMessage(itemsPlural, { count: 'abc' }, 'en')).toBe('');
  });

  it('renders an empty string when the plural param is an empty string', () => {
    expect(formatMessage(itemsPlural, { count: '' }, 'en')).toBe('');
  });

  it('still resolves a numeric string plural param', () => {
    expect(formatMessage(itemsPlural, { count: '3' }, 'en')).toBe('3 items');
  });
});
