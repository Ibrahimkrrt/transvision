export type Messages = Record<string, string>;

export const messages: Record<string, Record<string, Messages>> = {
  home: {
    en: {
      title: 'Welcome to Transvision',
      greeting: 'Hello {name}',
      tagline: 'This message only exists in English',
    },
    fr: {
      title: 'Bienvenue sur Transvision',
      greeting: 'Bonjour {name}',
    },
  },
  cart: {
    en: {
      items: '{count, plural, one {# item} other {# items}}',
    },
    fr: {
      items: '{count, plural, one {# article} other {# articles}}',
    },
  },
};
