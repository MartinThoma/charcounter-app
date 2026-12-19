# Product: Char Counter

## Users

People who write for limited spaces (posts on X and Bluesky, bios, form fields, assignments with
a word count), on a phone or a desktop, sometimes without a good connection.

## Purpose

See at a glance how long a text is, and turn a long text into a thread that fits X or Bluesky,
without an account, an ad or sending the text anywhere.

## Requirements

- One large text field. Below it, live while typing: characters, characters without whitespace,
  words, sentences.
  - Characters are grapheme clusters (what a reader sees as one character; 👍🏽 is one).
  - Words and sentences follow Unicode text segmentation. A sentence needs a letter or a digit,
    so a trailing emoji is no sentence of its own. Common abbreviations (Dr., Mr., e.g., i.e., …)
    do not end a sentence; single letters do ("posts on X. Then …").
- The length of the whole text as X and as Bluesky count it, out of 280 and 300, in red when over.
  - X: code points U+0000–U+10FF and some punctuation count 1, everything else 2, an emoji 2,
    every link 23 (links with http(s)://, www. or a common top-level domain).
  - Bluesky: graphemes; links count in full.
- "Split into posts for": Off (default), X or Bluesky.
  - Whole sentences are packed greedily into posts within the limit; whitespace between
    sentences, paragraph breaks included, is kept inside a post and trimmed at its ends.
  - A sentence longer than the limit is split between words (a link stays whole), a word longer
    than the limit between characters.
  - Optional numbering appends " n/total" to every post of a thread; the counter counts against
    the limit. A text that fits one post is never numbered.
  - Every post shows its length and has a Copy button.
- "Clear" empties the text, with Undo.
- Installed, the app is a share target (Android, ChromeOS; iOS has none): text shared with it
  replaces the text, with Undo, also offline. Title, text and link are joined by blank lines,
  each only once (a link that is already in the text is not added again). The shared text does
  not stay in the address, so a reload does not bring it back.
- "Lorem ipsum" opens a generator: an amount and a unit (words, sentences, paragraphs, or exactly
  that many characters), then "Insert" (at the cursor, replacing a selection, separated from the
  text around it by a space, or a blank line for paragraphs) or "Replace text". Both can be undone
  from the toast. The text always starts with "Lorem ipsum dolor sit amet, consectetur adipiscing
  elit."; the rest is random Latin words, sentences of 5–14 words, paragraphs of 4–8 sentences.
  Generated characters end in a whole word and a period. The last amount and unit are remembered.
  Maximums: 1,500 words, 150 sentences, 20 paragraphs, 10,000 characters, so the result stays
  around 10,000 characters and the counts and posts keep up with typing.
- The text and settings survive reloads, updates and going offline.
- In the first of the browser's preferred languages that the app has: English, German, French,
  Spanish, Indonesian or Chinese (Simplified, also for zh-TW/zh-HK); English otherwise. No
  language switcher. Everything is translated, the install dialog and update messages included;
  "Lorem ipsum", "X", "Bluesky" and the generated Latin text stay as they are. Numbers use the
  language's grouping (1,234 / 1.234), counted texts its plural forms.
- Works offline after the first visit; installable on phones and desktops.
- The version and whether it is the latest are visible in the install dialog.

## Non-goals

- Posting to X or Bluesky, accounts, sync between devices.
- Exact parity with X's link detection (it uses the full list of top-level domains).
- Other platforms (Mastodon, Threads) for now.
- A translated app name or manifest; the name "Char Counter" is the same everywhere.
