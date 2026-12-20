import { hasText } from '../has-text';

export type QaIssueType = 'missing' | 'fallback' | 'placeholder' | 'plural' | 'untranslated';
export type QaSeverity = 'error' | 'warning' | 'info';

export interface QaIssue {
  type: QaIssueType;
  severity: QaSeverity;
  label: string;
  detail: string;
}

export interface QaCheckInput {
  current?: string;
  fallback?: string;
  language: string;
  fallbackLanguage: string;
}

const SEVERITY_ORDER: Record<QaSeverity, number> = { error: 0, warning: 1, info: 2 };
const CATEGORY_ORDER = ['zero', 'one', 'two', 'few', 'many', 'other'];

export function checkMessage(input: QaCheckInput): QaIssue[] {
  const { current, fallback, language, fallbackLanguage } = input;
  const issues: QaIssue[] = [];
  const currentHasText = hasText(current);
  const fallbackHasText = hasText(fallback);
  const sameLanguage = language === fallbackLanguage;

  if (!currentHasText && !fallbackHasText) {
    issues.push({
      type: 'missing',
      severity: 'error',
      label: 'Missing',
      detail: sameLanguage
        ? `No translation in "${language}".`
        : `No translation in "${language}" or "${fallbackLanguage}".`,
    });
  } else if (!currentHasText && !sameLanguage) {
    issues.push({
      type: 'fallback',
      severity: 'warning',
      label: 'Fallback',
      detail:
        current === undefined
          ? `No "${language}" translation, showing the fallback.`
          : `"${language}" translation is empty, showing the fallback.`,
    });
  }

  if (!sameLanguage && currentHasText && fallbackHasText) {
    const currentArgs = extractArguments(current);
    const fallbackArgs = extractArguments(fallback);
    const missing = [...fallbackArgs].filter((name) => !currentArgs.has(name));
    const unexpected = [...currentArgs].filter((name) => !fallbackArgs.has(name));
    if (missing.length || unexpected.length) {
      const parts: string[] = [];
      if (missing.length) {
        parts.push(`Missing ${formatNames(missing)}.`);
      }
      if (unexpected.length) {
        parts.push(`Unexpected ${formatNames(unexpected)}.`);
      }
      parts.push(`Compared with "${fallbackLanguage}".`);
      issues.push({
        type: 'placeholder',
        severity: 'error',
        label: 'Placeholders',
        detail: parts.join(' '),
      });
    }
  }

  if (!sameLanguage && currentHasText && fallbackHasText && current.trim() === fallback.trim()) {
    issues.push({
      type: 'untranslated',
      severity: 'info',
      label: 'Untranslated?',
      detail: `Same text as "${fallbackLanguage}".`,
    });
  }

  if (!sameLanguage && currentHasText) {
    const required = pluralCategories(language);
    if (required.size > 0) {
      const absent = new Set<string>();
      for (const labels of extractPluralBlocks(current)) {
        for (const category of required) {
          if (!labels.includes(category)) {
            absent.add(category);
          }
        }
      }
      if (absent.size > 0) {
        const names = CATEGORY_ORDER.filter((c) => absent.has(c)).map((c) => `"${c}"`);
        issues.push({
          type: 'plural',
          severity: 'warning',
          label: 'Plural forms',
          detail: `Missing ${names.join(', ')} for "${language}".`,
        });
      }
    }
  }

  return issues.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}

function formatNames(names: string[]): string {
  return names.map((name) => `{${name}}`).join(', ');
}

// Safe counterpart of the formatter's brace matching: returns -1 instead of throwing, so QA never
// breaks on a malformed message.
function matchingBrace(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    if (text[i] === '{') {
      depth++;
    } else if (text[i] === '}') {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

function walkPlaceholders(
  message: string,
  onArgument: (name: string) => void,
  onPlural: (clauseLabels: string[]) => void,
): void {
  let i = 0;
  while (i < message.length) {
    if (message[i] !== '{') {
      i++;
      continue;
    }
    const close = matchingBrace(message, i);
    if (close === -1) {
      return;
    }
    const inner = message.slice(i + 1, close);
    const pluralMatch = inner.match(/^\s*(\w+)\s*,\s*plural\s*,\s*(.+)$/s);
    if (pluralMatch) {
      onArgument(pluralMatch[1]);
      const clauses = parseClauses(pluralMatch[2]);
      onPlural(clauses.map((clause) => clause.label));
      for (const clause of clauses) {
        walkPlaceholders(clause.body, onArgument, onPlural);
      }
    } else if (inner.trim() !== '') {
      onArgument(inner.trim());
    }
    i = close + 1;
  }
}

function parseClauses(source: string): { label: string; body: string }[] {
  const clauses: { label: string; body: string }[] = [];
  let i = 0;
  while (i < source.length) {
    if (/\s/.test(source[i])) {
      i++;
      continue;
    }
    const labelMatch = source.slice(i).match(/^(=?\w+)\s*\{/);
    if (!labelMatch) {
      break;
    }
    const braceStart = i + labelMatch[0].length - 1;
    const braceEnd = matchingBrace(source, braceStart);
    if (braceEnd === -1) {
      break;
    }
    clauses.push({ label: labelMatch[1], body: source.slice(braceStart + 1, braceEnd) });
    i = braceEnd + 1;
  }
  return clauses;
}

function extractArguments(message: string): Set<string> {
  const names = new Set<string>();
  walkPlaceholders(
    message,
    (name) => names.add(name),
    () => undefined,
  );
  return names;
}

function extractPluralBlocks(message: string): string[][] {
  const blocks: string[][] = [];
  walkPlaceholders(
    message,
    () => undefined,
    (labels) => blocks.push(labels),
  );
  return blocks;
}

const categoryCache = new Map<string, ReadonlySet<string>>();

// The plural categories a language uses for whole numbers. Sampling 0..1000 keeps Polish few/many
// and ignores French and Spanish "many", which only applies to millions. Unknown language codes
// (for example a demo "jp") yield an empty set so the plural check is skipped.
function pluralCategories(language: string): ReadonlySet<string> {
  const cached = categoryCache.get(language);
  if (cached) {
    return cached;
  }
  let categories: ReadonlySet<string> = new Set();
  try {
    if (Intl.PluralRules.supportedLocalesOf(language).length > 0) {
      const rules = new Intl.PluralRules(language);
      const found = new Set<string>();
      for (let n = 0; n <= 1000; n++) {
        found.add(rules.select(n));
      }
      categories = found;
    }
  } catch {
    categories = new Set();
  }
  categoryCache.set(language, categories);
  return categories;
}
