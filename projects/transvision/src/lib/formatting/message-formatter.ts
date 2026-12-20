export function formatMessage(
  message: string,
  params: Record<string, unknown> | undefined,
  locale: string,
): string {
  const resolvedParams = params ?? {};
  let result = '';
  let i = 0;

  while (i < message.length) {
    const char = message[i];

    if (char !== '{') {
      result += char;
      i++;
      continue;
    }

    const closeIndex = findMatchingBrace(message, i);
    const inner = message.slice(i + 1, closeIndex);
    result += formatPlaceholder(inner, resolvedParams, locale);
    i = closeIndex + 1;
  }

  return result;
}

function findMatchingBrace(message: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < message.length; i++) {
    if (message[i] === '{') {
      depth++;
    }
    if (message[i] === '}') {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }
  throw new Error(`Unmatched '{' in message: ${message}`);
}

function formatPlaceholder(inner: string, params: Record<string, unknown>, locale: string): string {
  const pluralMatch = inner.match(/^(\w+)\s*,\s*plural\s*,\s*(.+)$/s);
  if (pluralMatch) {
    const paramName = pluralMatch[1];
    const clausesSource = pluralMatch[2];
    const rawCount = params[paramName];
    const count = rawCount === null || rawCount === '' ? NaN : Number(rawCount);
    if (!Number.isFinite(count)) {
      return '';
    }
    return formatPlural(count, clausesSource, params, locale);
  }

  const paramName = inner.trim();
  return String(params[paramName] ?? '');
}

function formatPlural(
  count: number,
  clausesSource: string,
  params: Record<string, unknown>,
  locale: string,
): string {
  const clauses = parsePluralClauses(clausesSource);
  const category = new Intl.PluralRules(locale).select(count);
  const clause = clauses[category] ?? clauses['other'];
  if (clause === undefined) {
    throw new Error(`Plural message has no "other" clause: {${clausesSource}}`);
  }

  const formattedCount = new Intl.NumberFormat(locale).format(count);
  const withCount = clause.replace(/#/g, formattedCount);
  return formatMessage(withCount, params, locale);
}

function parsePluralClauses(source: string): Record<string, string> {
  const clauses: Record<string, string> = {};
  let i = 0;

  while (i < source.length) {
    if (/\s/.test(source[i])) {
      i++;
      continue;
    }

    const remainder = source.slice(i);
    const labelMatch = remainder.match(/^(\w+)\s*\{/);
    if (!labelMatch) {
      throw new Error(`Malformed plural clauses: {${source}}`);
    }

    const label = labelMatch[1];
    const braceStart = i + labelMatch[0].length - 1;
    const braceEnd = findMatchingBrace(source, braceStart);
    clauses[label] = source.slice(braceStart + 1, braceEnd);
    i = braceEnd + 1;
  }

  return clauses;
}
