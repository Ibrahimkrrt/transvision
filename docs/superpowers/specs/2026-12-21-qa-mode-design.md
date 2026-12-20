# QA mode redesign

Date: 2026-12-21. Status: approved ("apply all").

## Intent

QA mode should tell whoever is checking a language what is wrong with the translations on the page, not only which keys use the fallback. It started from a bug: clearing a translation in the edit overlay and saving stores `''`, which every check treats as a real message, so QA flagged nothing and the page rendered blank text.

## Goals

- An empty or whitespace-only message counts as missing everywhere (render, QA, missing key counter).
- QA flags five kinds of issues on `[tvEditable]` elements: missing, fallback, untranslated, placeholder mismatch, plural forms.
- The dev tools panel lists every issue on the page, with counts and navigation.

## Non-goals

- Checking text that has no `[tvEditable]` or keys that are not rendered on the page.
- Translating labels (QA labels stay in English, like the rest of the dev tools).
- A deliberate "empty on purpose" translation. If ever needed, it becomes an explicit opt-in.

## Definitions

`L` is the current language, `F` the fallback language. `hasText(v)` is `v !== undefined && v.trim() !== ''`.

| Check                | Flags when                                                                                                               | Severity | Mark                                | Tooltip label and detail                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Missing              | `!hasText(L)` and `!hasText(F)`                                                                                          | error    | red wavy underline                  | `Missing`: `No translation in "fr" or "en".`                                                                                             |
| Fallback             | `L !== F`, `!hasText(L)`, `hasText(F)`                                                                                   | warning  | amber wavy underline (today's mark) | `Fallback`: `No "fr" translation, showing the fallback.` or, when the value is empty, `"fr" translation is empty, showing the fallback.` |
| Placeholder mismatch | `L !== F`, both have text, the sets of argument names differ (`{name}` and plural arguments like `{count, plural, ...}`) | error    | red wavy underline                  | `Placeholders`: `Missing {name}.` and/or `Unexpected {foo}.` compared with `"en"`                                                        |
| Plural forms         | `L` has text with a plural block that lacks a category the language uses for whole numbers                               | warning  | amber wavy underline                | `Plural forms`: `Missing "few", "many" for "pl".`                                                                                        |
| Untranslated         | `L !== F`, both have text, `L.trim() === F.trim()`                                                                       | info     | muted dotted underline              | `Untranslated?`: `Same text as "en".`                                                                                                    |

Plural categories for a language: the set of `new Intl.PluralRules(L).select(n)` for whole numbers `n` from 0 to 1000. This keeps Polish `few`/`many` and ignores French and Spanish `many`, which only applies to millions. Skip the plural check when `Intl.PluralRules.supportedLocalesOf(L)` is empty (for example the demo's `jp` code), to avoid false flags.

One element can have several issues. The mark uses the most severe (error, then warning, then info); the tooltip lists all of them.

## When and how it triggers

- Turned on by choosing QA in the dev tools panel. Off in every other mode.
- Each `[tvEditable]` re-checks reactively when the mode, the current language, its key, or the stored messages change. Switching language, a namespace finishing loading, and saving in the edit overlay all re-run the checks with no reload.
- Checks read raw messages from the store for `L` and `F` only.

## Rendering fix

`translate()` treats a message without text as absent: it falls back to `F`, then to the missing marker or raw key, and records a missing key. `rawMessage()` still returns the raw value (the edit overlay needs `''` to show an empty field).

## Overview in the panel

In QA mode the panel shows counts per issue type and a list of issues on the page (key and label), in document order. Clicking an item scrolls the element into view (centred), focuses it if focusable, briefly highlights it and shows its tooltip. A "Next issue" button cycles through the list. The data comes from a root registry service that each `[tvEditable]` updates while QA mode is on and clears on destroy or mode change.

## Approaches considered

- Treat empty as missing in one shared check (chosen): fixes stored values from any source, including translation files exported with empty strings.
- Make the edit overlay refuse or convert empty saves: only fixes saves from the overlay, not files.
- Run checks on a whole namespace instead of rendered elements: finds keys that are not on screen but cannot point at an element; left for later.

## Slices

1. Empty text fix, the checks module, directive marks and tooltip with several issues, registry service, styles, docs.
2. Panel overview: counts, list, navigation, docs, changelog.
