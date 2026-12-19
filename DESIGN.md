# Design: Char Counter

## Architecture

Follows the PWA standards 1.1.0 without deviations. App logic in `src/model.js` (no DOM, unit
tested): the statistics use `Intl.Segmenter` (grapheme, word, sentence); `measureForX` and
`measureForBluesky` give a text's length as each platform counts it; `splitIntoPosts` packs
sentences greedily, falling back to words and then characters for pieces that are too long. With
numbering, it reserves room for a counter of d digits and repacks with d + 1 digits if that gives
10^d posts or more. `generateLoremIpsum` builds sentences from a
Latin word list that has a word of every length from 1 to 13, so an exact character count can
always end in a whole word and a period; it takes `random` as a parameter for reproducible tests.
UI wiring in `src/main.js`. The manifest's `share_target` sends shared text to `./?title=…&text=…&url=…`
(GET, so the service worker serves it from the cache offline); `getSharedText` reads it, and
`main.js` removes the query string with `history.replaceState`.

Languages (UX-06): `main.js` picks the language once at start with `detectLanguage()`
(`src/i18n.js`), merges the generic texts (`src/pwa-messages.js`) with the app's own
(`src/messages.js`), translates the page's `data-i18n` elements, sets `<html lang>`, and passes
the texts to `startUpdates()` and `startInstallButton()`. Dynamic texts go through `say()`, which
fills `{placeholders}`, formats numbers and picks plural forms (`Intl.PluralRules`). The text and settings are stored in `localStorage`
on every change, so `isBusy()` is always false and updates are applied as soon as they are
downloaded.

## Visual design

- Tokens in `src/styles.css` (`--bg`, `--surface`, `--text`, `--muted`, `--line`, `--accent`,
  `--ok`, `--bad`), each with a light and a dark value.
- System font stack; numbers use tabular figures. The text field uses at least 16 px, so iOS does
  not zoom in on focus.
- Four statistics as cards in a row (two by two on phones).
- The platform choice is a segmented control of pill-shaped radio buttons; each shows the whole
  text's length for that platform, the count in red when it is over the limit.
- Posts are cards with the text (line breaks kept, long links wrap) and a footer with the post's
  number, its length and a Copy button.
- The lorem ipsum generator is a modal `<dialog>` (like the install dialog) with a number field
  and a unit select; the browser's form validation keeps the amount within its limits.
- One accent colour (blue). Green and red mean "latest version" / "newer version available", and
  red also "over the limit".
- Icon: lines of text cut into two posts by a dashed line.

## Motion

Buttons shrink slightly while pressed; toasts fade in. All motion is off with `prefers-reduced-motion`.
