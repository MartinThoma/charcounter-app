// The app's logic, without DOM access, so `node --test` covers it (PWA standards ARCH-06):
// text statistics, the post lengths of X and Bluesky, and splitting a text into posts.

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const words = new Intl.Segmenter(undefined, { granularity: "word" });
const sentences = new Intl.Segmenter(undefined, { granularity: "sentence" });

/** The user-perceived characters of `text`: "👍🏽" and "é" (e + combining accent) are one each. */
export function getGraphemes(text) {
  return Array.from(graphemes.segment(text), (segment) => segment.segment);
}

// Unicode sentence segmentation ends a sentence after "Dr." in "Dr. Smith". A segment that ends in
// one of these abbreviations (and no line break) continues into the next one. Single letters are
// not on the list: "posts on X. Then" ends a sentence.
const ABBREVIATION_END = /(?:^|[\s("'])(?:Mr|Mrs|Ms|Mx|Dr|Prof|Sr|Jr|St|vs|e\.g|i\.e|z\.B|bzw|ca|Nr|No)\.[^\S\n]+$/u;

/** The sentences of `text`, each with the whitespace that follows it, so joining them gives `text`. */
export function getSentences(text) {
  const result = [];
  let pending = "";
  for (const { segment } of sentences.segment(text)) {
    pending += segment;
    if (!ABBREVIATION_END.test(pending)) {
      result.push(pending);
      pending = "";
    }
  }
  if (pending) result.push(pending);
  return result;
}

/** Characters, non-whitespace characters, words and sentences of `text`. */
export function calculateStats(text) {
  const characters = getGraphemes(text);
  return {
    characters: characters.length,
    nonWhitespace: characters.filter((character) => !/^\s+$/u.test(character)).length,
    words: Array.from(words.segment(text)).filter((segment) => segment.isWordLike).length,
    sentences: getSentences(text).filter((sentence) => /[\p{L}\p{N}]/u.test(sentence)).length,
  };
}

// ---------- Post lengths ----------

// X counts every link as 23 characters (it shortens them to t.co links). Like X, a link does not
// include punctuation at its end ("see https://example.com." ends the link before the dot).
const TLDS = "com|org|net|edu|gov|io|co|me|ai|app|dev|info|eu|de|uk|fr|es|it|nl|ch|at|us|ca|ly|gl|tv|be|social|xyz";
const URL_PATTERN = new RegExp(
  String.raw`(?:https?:\/\/|www\.)[^\s]+` +
    String.raw`|(?<![\p{L}\p{N}@.-])(?:[\p{L}\p{N}-]+\.)+(?:${TLDS})(?![\p{L}\p{N}-])(?:\/[^\s]*)?`,
  "gu",
);
const URL_TRAILING_PUNCTUATION = /[.,:;!?'"’”)\]]+$/u;
const X_URL_LENGTH = 23;

// Code points X counts once; everything else (CJK, most symbols, emoji) counts twice.
const X_LIGHT_RANGES = [
  [0, 4351],
  [8192, 8205],
  [8208, 8223],
  [8242, 8247],
];
const EMOJI_PATTERN = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\p{Regional_Indicator}|\u20E3/u;

export const PLATFORMS = {
  x: { name: "X", limit: 280, measure: measureForX },
  bluesky: { name: "Bluesky", limit: 300, measure: measureForBluesky },
};

/** The length X gives `text` (out of 280): weighted characters, emoji 2, every link 23. */
export function measureForX(text) {
  const normalized = text.normalize("NFC");
  let length = 0;
  let position = 0;
  for (const match of normalized.matchAll(URL_PATTERN)) {
    const url = match[0].replace(URL_TRAILING_PUNCTUATION, "");
    length += measureWeightedForX(normalized.slice(position, match.index)) + X_URL_LENGTH;
    position = match.index + url.length;
  }
  return length + measureWeightedForX(normalized.slice(position));
}

function measureWeightedForX(text) {
  let length = 0;
  for (const character of getGraphemes(text)) {
    if (EMOJI_PATTERN.test(character)) {
      length += 2;
      continue;
    }
    for (const codePoint of character) {
      const code = codePoint.codePointAt(0);
      length += X_LIGHT_RANGES.some(([low, high]) => code >= low && code <= high) ? 1 : 2;
    }
  }
  return length;
}

/** The length Bluesky gives `text` (out of 300): characters as the user sees them. */
export function measureForBluesky(text) {
  return getGraphemes(text).length;
}

// ---------- Splitting ----------

/**
 * `text` as posts of at most `limit` (as `measure` counts), packed with whole sentences. A sentence
 * that is too long for one post is split between words, and a word that is too long between
 * characters. With `numbering`, each post of a thread ends in " 1/3", " 2/3", …, within the limit.
 */
export function splitIntoPosts(text, { limit, measure, numbering = false }) {
  const units = getSentences(text);
  const posts = packIntoPosts(units, limit, measure, "");
  if (!numbering || posts.length <= 1) return posts;
  // The counter's width depends on the number of posts: reserve room for d digits, and try again
  // with one more digit if that gives 10^d posts or more.
  for (let digits = 1; ; digits++) {
    const widest = "9".repeat(digits);
    const numbered = packIntoPosts(units, limit, measure, ` ${widest}/${widest}`);
    if (numbered.length < 10 ** digits) {
      return numbered.map((post, index) => `${post} ${index + 1}/${numbered.length}`);
    }
  }
}

/** Packs `units` greedily into posts that fit `limit` together with `reserve`. */
function packIntoPosts(units, limit, measure, reserve) {
  const checkFits = (candidate) => measure(candidate.trim() + reserve) <= limit;
  const posts = [];
  let current = "";

  const finishPost = () => {
    if (current.trim()) posts.push(current.trim());
    current = "";
  };
  const addPiece = (piece, level) => {
    if (checkFits(current + piece)) {
      current += piece;
      return;
    }
    finishPost();
    if (checkFits(piece)) {
      current = piece;
      return;
    }
    if (level === 2) {
      // A single character that does not fit even alone becomes a post of its own, so splitting ends.
      posts.push(piece);
      return;
    }
    // Too long for a post of its own: split sentences between words (keeping links whole),
    // and words between characters.
    const pieces = level === 0 ? piece.split(/(?<=\s)(?=\S)/u) : getGraphemes(piece);
    for (const smaller of pieces) addPiece(smaller, level + 1);
  };

  for (const unit of units) addPiece(unit, 0);
  finishPost();
  return posts;
}

// ---------- Lorem ipsum ----------

const LOREM_OPENING = ["lorem", "ipsum", "dolor", "sit", "amet,", "consectetur", "adipiscing", "elit"];
// Every length from 1 to 13 letters is there, so createLoremWords can fill any length exactly.
const LOREM_WORDS = (
  "a ad ex ea et id in ut do qui sed non est sit amet elit quis sint esse anim sunt duis aute nisi " +
  "enim dolor ipsum minim magna irure nulla velit culpa lorem tempor aliqua veniam labore dolore " +
  "fugiat cillum mollit commodo aliquip laboris nostrud eiusmod ullamco officia laborum pariatur " +
  "occaecat proident deserunt voluptate cupidatat consequat excepteur incididunt adipiscing " +
  "consectetur exercitation reprehenderit"
).split(" ");

// Caps keep the largest text near 10,000 characters (about 35 posts on X), so counting and
// splitting it still keep up with typing.
export const LOREM_UNITS = {
  words: { max: 1_500 },
  sentences: { max: 150 },
  paragraphs: { max: 20 },
  characters: { max: 10_000 },
};

/**
 * Lorem ipsum text of `count` words, sentences, paragraphs or characters (`unit`, a key of
 * LOREM_UNITS). It starts with "Lorem ipsum dolor sit amet, consectetur adipiscing elit."; the rest
 * is random Latin words. `random` returns numbers in [0, 1) like Math.random.
 */
export function generateLoremIpsum({ count, unit, random = Math.random }) {
  const n = Math.min(Math.max(Math.floor(count) || 0, 0), LOREM_UNITS[unit].max);
  if (n === 0) return "";
  if (unit === "words") return createLoremSentences(Infinity, random, n).join(" ");
  if (unit === "sentences") return createLoremSentences(n, random).join(" ");
  if (unit === "paragraphs") {
    const paragraphs = [];
    for (let i = 0; i < n; i++) {
      const sentences = createLoremSentences(pickInteger(random, 4, 8), random, Infinity, i === 0);
      paragraphs.push(sentences.join(" "));
    }
    return paragraphs.join("\n\n");
  }
  return createLoremCharacters(n, random);
}

function pickInteger(random, low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

function pickWord(random, words = LOREM_WORDS) {
  return words[Math.floor(random() * words.length)];
}

function capitalizeFirst(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Up to `sentenceCount` sentences with `wordCount` words in all, whichever ends first. */
function createLoremSentences(sentenceCount, random, wordCount = Infinity, withOpening = true) {
  const sentences = [];
  let wordsLeft = wordCount;
  while (sentences.length < sentenceCount && wordsLeft > 0) {
    let words;
    if (withOpening && sentences.length === 0) {
      words = LOREM_OPENING.slice(0, wordsLeft);
    } else {
      words = Array.from({ length: Math.min(pickInteger(random, 5, 14), wordsLeft) }, () => pickWord(random));
      if (words.length >= 8 && random() < 0.5) words[pickInteger(random, 2, words.length - 4)] += ",";
    }
    wordsLeft -= words.length;
    sentences.push(`${capitalizeFirst(words.join(" ")).replace(/,$/u, "")}.`);
  }
  return sentences;
}

/** Exactly `length` characters: whole sentences, then words chosen to end in a period exactly. */
function createLoremCharacters(length, random) {
  if (length === 1) return "a";
  let text = "";
  // Whole words while at least " a." (3 characters) still fits after them.
  for (const word of createLoremSentences(Infinity, random, Math.ceil(length / 2)).join(" ").split(" ")) {
    const candidate = text ? `${text} ${word}` : word;
    if (candidate.length === length && candidate.endsWith(".")) return candidate;
    if (candidate.length > length - 3) break;
    text = candidate;
  }
  if (!text) return createLoremWords(length, random, true);
  return `${text} ${createLoremWords(length - text.length - 1, random, text.endsWith("."))}`;
}

/** Words that, with the spaces between them and a final period, are exactly `length` (≥ 2) long. */
function createLoremWords(length, random, capitalize) {
  const words = [];
  let left = length - 1;
  while (left > 0) {
    const exact = LOREM_WORDS.filter((word) => word.length === left);
    // A word that leaves room for a space and at least one more letter, or one that fits exactly.
    const word = exact.length ? pickWord(random, exact) : pickWord(random, LOREM_WORDS.filter((w) => w.length <= left - 2));
    words.push(word);
    left -= word.length + (exact.length ? 0 : 1);
  }
  const text = `${words.join(" ")}.`;
  return capitalize ? capitalizeFirst(text) : text;
}

/**
 * `text` with `insertion` in place of the selection `start`–`end`, separated from the text around
 * it by `separator`: " " (whitespace already there is enough) or "\n\n" (exactly one blank line
 * on each side). Returns the new text and the selection of the inserted part.
 */
export function insertIntoText(text, insertion, start, end, separator = " ") {
  let before = text.slice(0, start);
  let after = text.slice(end);
  let lead;
  let trail;
  if (separator.includes("\n")) {
    before = before.replace(/[^\S\n]+$/u, "");
    after = after.replace(/^[^\S\n]+/u, "");
    const newlinesBefore = before.match(/\n*$/u)[0].length;
    const newlinesAfter = after.match(/^\n*/u)[0].length;
    lead = before ? "\n".repeat(Math.max(0, 2 - newlinesBefore)) : "";
    trail = after ? "\n".repeat(Math.max(0, 2 - newlinesAfter)) : "";
  } else {
    lead = before && !/\s$/u.test(before) ? separator : "";
    trail = after && !/^\s/u.test(after) ? separator : "";
  }
  const insertedStart = before.length + lead.length;
  return {
    text: before + lead + insertion + trail + after,
    selectionStart: insertedStart,
    selectionEnd: insertedStart + insertion.length,
  };
}

// ---------- Sharing ----------

/**
 * The text another app shared with Char Counter (the share_target of manifest.webmanifest puts
 * it into the query string as title, text and url), or null. Apps fill these differently: a
 * browser may send the page's title and its link, or the link inside the text. Each part appears
 * once, in the order title, text, link, separated by a blank line.
 */
export function getSharedText(search) {
  const params = new URLSearchParams(search);
  let parts = [];
  for (const name of ["title", "text", "url"]) {
    const part = (params.get(name) ?? "").trim();
    if (!part || parts.some((other) => other.includes(part))) continue;
    parts = parts.filter((other) => !part.includes(other));
    parts.push(part);
  }
  return parts.length ? parts.join("\n\n") : null;
}

// ---------- Saved state ----------

/** Fresh state: no text, splitting off. `split` is "off" or a key of PLATFORMS; the lorem ipsum
 * fields are the last choice in its dialog. */
export function createState() {
  return { text: "", split: "off", numbering: false, loremCount: 5, loremUnit: "sentences" };
}

/** The state read back from storage text; fresh values for anything missing or broken. */
export function parseState(text) {
  const state = createState();
  let saved;
  try {
    saved = JSON.parse(text);
  } catch {
    return state;
  }
  if (typeof saved?.text === "string") state.text = saved.text;
  if (saved?.split === "off" || Object.hasOwn(PLATFORMS, saved?.split ?? "")) state.split = saved.split;
  if (typeof saved?.numbering === "boolean") state.numbering = saved.numbering;
  if (Object.hasOwn(LOREM_UNITS, saved?.loremUnit ?? "")) state.loremUnit = saved.loremUnit;
  const count = saved?.loremCount;
  if (Number.isInteger(count) && count >= 1 && count <= LOREM_UNITS[state.loremUnit].max) state.loremCount = count;
  return state;
}
