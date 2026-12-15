export const MODE_STYLES_ID = 'tv-mode-styles';

// Every selector sits in :where() so the defaults have zero specificity and any app rule wins.
export const MODE_STYLES_CSS = `
:where(:root) {
  --tv-inspect: #3d7ff5;
  --tv-edit: #c2389a;
  --tv-qa: #e8a317;
  --tv-surface: #1b1f2a;
  --tv-raised: #252a38;
  --tv-line: #343b4d;
  --tv-text: #eef0f5;
  --tv-muted: #9aa3b8;
}

:where(.tv-inspect) {
  outline: 1.5px dashed var(--tv-inspect);
  outline-offset: 2px;
  cursor: help;
}

:where(.tv-inspect:hover) {
  outline-style: solid;
  background-color: color-mix(in srgb, var(--tv-inspect) 8%, transparent);
}

:where(.tv-editable) {
  outline: 1.5px solid color-mix(in srgb, var(--tv-edit) 55%, transparent);
  outline-offset: 2px;
  cursor: pointer;
}

:where(.tv-editable:hover, .tv-editable:focus-visible) {
  outline: 2px solid var(--tv-edit);
  background-color: color-mix(in srgb, var(--tv-edit) 10%, transparent);
}

:where(.tv-qa-fallback) {
  text-decoration: underline wavy var(--tv-qa);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
  background-color: color-mix(in srgb, var(--tv-qa) 14%, transparent);
}

@media (prefers-reduced-motion: no-preference) {
  :where(.tv-inspect, .tv-editable, .tv-qa-fallback) {
    transition:
      outline-color 120ms ease-out,
      background-color 120ms ease-out;
  }
}

@media (forced-colors: active) {
  :where(.tv-inspect) {
    outline-color: Highlight;
  }

  :where(.tv-editable, .tv-editable:hover, .tv-editable:focus-visible) {
    outline-color: Highlight;
  }

  :where(.tv-qa-fallback) {
    text-decoration-color: Mark;
    text-decoration-thickness: 1.5px;
    background-color: transparent;
  }
}
`;

export function ensureModeStyles(document: Document, nonce?: string | null): void {
  const head = document.head;
  if (!head || document.getElementById(MODE_STYLES_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = MODE_STYLES_ID;
  if (nonce) {
    style.setAttribute('nonce', nonce);
  }
  style.textContent = MODE_STYLES_CSS;
  head.appendChild(style);
}
