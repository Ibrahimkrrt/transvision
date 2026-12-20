export const MODE_STYLES_ID = 'tv-mode-styles';

// Every selector sits in :where() so the defaults have zero specificity and any app rule wins.
export const MODE_STYLES_CSS = `
:where(:root) {
  --tv-inspect: #3d7ff5;
  --tv-edit: #c2389a;
  --tv-qa: #e8a317;
  --tv-qa-error: #e5484d;
  --tv-qa-info: #9aa3b8;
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

:where(.tv-qa-missing, .tv-qa-fallback, .tv-qa-placeholder, .tv-qa-plural, .tv-qa-untranslated) {
  text-decoration: underline wavy var(--tv-qa);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
  background-color: color-mix(in srgb, var(--tv-qa) 14%, transparent);
}

:where([data-qa-severity='error']) {
  text-decoration-color: var(--tv-qa-error);
  background-color: color-mix(in srgb, var(--tv-qa-error) 12%, transparent);
}

:where([data-qa-severity='info']) {
  text-decoration-style: dotted;
  text-decoration-color: var(--tv-qa-info);
  background-color: transparent;
}

:where(.tv-qa-pulse) {
  outline: 2px solid var(--tv-qa);
  outline-offset: 2px;
}

:where(.tv-qa-pulse[data-qa-severity='error']) {
  outline-color: var(--tv-qa-error);
}

:where(.tv-qa-pulse[data-qa-severity='info']) {
  outline-color: var(--tv-qa-info);
}

@media (prefers-reduced-motion: no-preference) {
  :where(.tv-qa-pulse) {
    animation: tv-qa-pulse 1200ms ease-out;
  }

  @keyframes tv-qa-pulse {
    0% {
      outline-offset: 2px;
      outline-width: 2px;
    }

    30% {
      outline-offset: 5px;
      outline-width: 4px;
    }

    100% {
      outline-offset: 2px;
      outline-width: 2px;
    }
  }
}

@media (prefers-reduced-motion: no-preference) {
  :where(
    .tv-inspect,
    .tv-editable,
    .tv-qa-missing,
    .tv-qa-fallback,
    .tv-qa-placeholder,
    .tv-qa-plural,
    .tv-qa-untranslated
  ) {
    transition:
      outline-color 120ms ease-out,
      background-color 120ms ease-out;
  }
}

:where(.tv-tooltip) {
  --tv-tooltip-tone: var(--tv-inspect);
  position: fixed;
  z-index: 35;
  box-sizing: border-box;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 10px;
  background: var(--tv-surface);
  color: var(--tv-text);
  border: 1px solid var(--tv-line);
  border-top: 2px solid var(--tv-tooltip-tone);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  font-family: system-ui, sans-serif;
  font-size: 12px;
  line-height: 1.4;
  overflow-wrap: anywhere;
  pointer-events: none;
}

:where(.tv-tooltip[hidden]) {
  display: none;
}

:where(.tv-tooltip[data-tone='qa']) {
  --tv-tooltip-tone: var(--tv-qa);
}

:where(.tv-tooltip[data-tone='error']) {
  --tv-tooltip-tone: var(--tv-qa-error);
}

:where(.tv-tooltip[data-tone='info']) {
  --tv-tooltip-tone: var(--tv-qa-info);
}

:where(.tv-tooltip__issues) {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 2px;
}

:where(.tv-tooltip__issues[hidden]) {
  display: none;
}

:where(.tv-tooltip__issue) {
  --tv-issue-tone: var(--tv-qa);
  display: flex;
  flex-direction: column;
  gap: 1px;
}

:where(.tv-tooltip__issue[data-tone='error']) {
  --tv-issue-tone: var(--tv-qa-error);
}

:where(.tv-tooltip__issue[data-tone='info']) {
  --tv-issue-tone: var(--tv-qa-info);
}

:where(.tv-tooltip__issue-label) {
  color: var(--tv-issue-tone);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

:where(.tv-tooltip__issue-detail) {
  color: var(--tv-muted);
}

:where(.tv-tooltip__label) {
  color: var(--tv-tooltip-tone);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

:where(.tv-tooltip__key) {
  color: var(--tv-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}

:where(.tv-tooltip__detail) {
  color: var(--tv-muted);
}

:where(.tv-tooltip)::after {
  content: '';
  position: absolute;
  left: var(--tv-tooltip-arrow-x, 50%);
  width: 8px;
  height: 8px;
  background: var(--tv-surface);
  border: 1px solid var(--tv-line);
  transform: translateX(-50%) rotate(45deg);
}

:where(.tv-tooltip[data-placement='top'])::after {
  bottom: -5px;
  border-top: 0;
  border-left: 0;
}

:where(.tv-tooltip[data-placement='bottom'])::after {
  top: -6px;
  border-bottom: 0;
  border-right: 0;
  background: var(--tv-tooltip-tone);
  border-color: var(--tv-tooltip-tone);
}

@media (prefers-reduced-motion: no-preference) {
  :where(.tv-tooltip:not([hidden])) {
    animation: tv-tooltip-in 120ms ease-out;
  }

  @keyframes tv-tooltip-in {
    from {
      opacity: 0;
      transform: translateY(2px);
    }
  }
}

@media (forced-colors: active) {
  :where(.tv-tooltip) {
    background: Canvas;
    color: CanvasText;
    border-color: CanvasText;
    box-shadow: none;
  }

  :where(
    .tv-tooltip__label,
    .tv-tooltip__key,
    .tv-tooltip__detail,
    .tv-tooltip__issue-label,
    .tv-tooltip__issue-detail
  ) {
    color: CanvasText;
  }

  :where(.tv-tooltip)::after {
    background: Canvas;
    border-color: CanvasText;
  }

  :where(.tv-inspect) {
    outline-color: Highlight;
  }

  :where(.tv-editable, .tv-editable:hover, .tv-editable:focus-visible) {
    outline-color: Highlight;
  }

  :where(.tv-qa-pulse, .tv-qa-pulse[data-qa-severity]) {
    outline-color: Highlight;
  }

  :where(
    .tv-qa-missing,
    .tv-qa-fallback,
    .tv-qa-placeholder,
    .tv-qa-plural,
    .tv-qa-untranslated
  ) {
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
