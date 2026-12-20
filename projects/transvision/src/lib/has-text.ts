// A message counts as present only when it holds visible text. Empty and whitespace-only values
// are treated as missing everywhere (render, QA, missing key counter).
export function hasText(value: string | undefined | null): value is string {
  return value !== undefined && value !== null && value.trim() !== '';
}
