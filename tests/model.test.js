import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateStats,
  generateLoremIpsum,
  getSharedText,
  insertIntoText,
  LOREM_UNITS,
  measureForBluesky,
  measureForX,
  parseState,
  PLATFORMS,
  splitIntoPosts,
} from "../src/model.js";

for (const [id, text, expected] of [
  ["empty", "", { characters: 0, nonWhitespace: 0, words: 0, sentences: 0 }],
  ["whitespace-only", " \n\t ", { characters: 4, nonWhitespace: 0, words: 0, sentences: 0 }],
  ["two-sentences", "Hello world. How are you?", { characters: 25, nonWhitespace: 21, words: 5, sentences: 2 }],
  ["paragraph-without-period", "Title\n\nBody text.", { characters: 17, nonWhitespace: 14, words: 3, sentences: 2 }],
  ["emoji-with-skin-tone", "Hi 👍🏽", { characters: 4, nonWhitespace: 3, words: 1, sentences: 1 }],
  ["combining-accent", "cafe\u0301", { characters: 4, nonWhitespace: 4, words: 1, sentences: 1 }],
  ["trailing-emoji-is-no-sentence", "How are you? 👍🏽", { characters: 14, nonWhitespace: 11, words: 3, sentences: 1 }],
  ["abbreviations-end-no-sentence", "Dr. Smith arrived, e.g. late. He left.\nMr. X said hi.", { characters: 53, nonWhitespace: 43, words: 11, sentences: 3 }],
  ["line-break-after-abbreviation-ends-sentence", "Signed, Dr.\nNext line", { characters: 21, nonWhitespace: 18, words: 4, sentences: 2 }],
  ["single-letter-ends-sentence", "Post it on X. Then wait.", { characters: 24, nonWhitespace: 19, words: 6, sentences: 2 }],
  ["punctuation-is-no-word", "Yes - no!", { characters: 9, nonWhitespace: 7, words: 2, sentences: 1 }],
]) {
  test(`Text statistics count what a reader sees: ${id}`, () => {
    // Characters are grapheme clusters, words are word-like segments and sentences are
    // sentence segments with a letter or digit (Unicode text segmentation, UAX #29).
    assert.deepEqual(calculateStats(text), expected);
  });
}

for (const [id, text, length] of [
  ["ascii", "Hello", 5],
  ["latin-accents", "Grüße", 5],
  ["cjk-counts-double", "你好", 4],
  ["emoji-counts-double", "👍", 2],
  ["emoji-sequence-counts-double", "👨‍👩‍👧", 2],
  ["flag-counts-double", "🇩🇪", 2],
  ["url-counts-23", "https://example.com/a/very/long/path/that/goes/on/and/on", 23],
  ["short-url-counts-23", "https://x.co", 23],
  ["bare-domain-counts-23", "see example.org", 27],
  ["url-without-trailing-period", "Go to https://example.com.", 6 + 23 + 1],
  ["email-is-no-url", "me@example.com", 14],
  ["file-name-is-no-url", "notes.txt", 9],
]) {
  test(`An X post length is weighted like X counts it: ${id}`, () => {
    // X (twitter-text v3) counts code points below U+1100 and some punctuation once, everything
    // else twice, every emoji twice and every link as 23.
    assert.equal(measureForX(text), length);
  });
}

for (const [id, text, length] of [
  ["ascii", "Hello", 5],
  ["cjk-counts-once", "你好", 2],
  ["emoji-sequence-counts-once", "👨‍👩‍👧", 1],
  ["url-counts-in-full", "https://example.com", 19],
]) {
  test(`A Bluesky post length counts graphemes: ${id}`, () => {
    assert.equal(measureForBluesky(text), length);
  });
}

const createSentence = (n) => `This is sentence number ${n}, which is moderately long.`;
const createSentences = (count) => Array.from({ length: count }, (_, i) => createSentence(i + 1)).join(" ");

test("A text that fits one post is returned unchanged as one post", () => {
  const text = "Short text. Two sentences.";
  assert.deepEqual(splitIntoPosts(text, PLATFORMS.x), [text]);
  assert.deepEqual(splitIntoPosts(text, { ...PLATFORMS.x, numbering: true }), [text]);
});

test("An empty or blank text splits into no posts", () => {
  assert.deepEqual(splitIntoPosts("", PLATFORMS.x), []);
  assert.deepEqual(splitIntoPosts("  \n ", PLATFORMS.x), []);
});

for (const [id, platform] of [
  ["x", PLATFORMS.x],
  ["bluesky", PLATFORMS.bluesky],
]) {
  test(`A long text splits at sentence ends into posts within the limit: ${id}`, () => {
    const text = createSentences(20);
    const posts = splitIntoPosts(text, platform);
    assert.ok(posts.length > 1);
    for (const post of posts) {
      assert.ok(platform.measure(post) <= platform.limit, `${platform.measure(post)}: ${post}`);
      assert.match(post, /^This .*\.$/u, "every post starts and ends at a sentence boundary");
    }
    assert.equal(posts.join(" "), text, "no text is lost or changed");
  });
}

test("Posts are packed greedily, so a post is only finished when the next sentence does not fit", () => {
  const posts = splitIntoPosts(createSentences(20), PLATFORMS.x);
  for (let i = 0; i < posts.length - 1; i++) {
    const nextSentence = posts[i + 1].match(/^.*?\.(?= |$)/u)[0];
    assert.ok(measureForX(`${posts[i]} ${nextSentence}`) > 280);
  }
});

test("A text of exactly the limit is one post, one character more is two", () => {
  assert.equal(splitIntoPosts("a".repeat(280), PLATFORMS.x).length, 1);
  assert.equal(splitIntoPosts("a".repeat(281), PLATFORMS.x).length, 2);
  assert.equal(splitIntoPosts("a".repeat(300), PLATFORMS.bluesky).length, 1);
  assert.equal(splitIntoPosts("a".repeat(301), PLATFORMS.bluesky).length, 2);
});

test("A sentence longer than a post is split between words", () => {
  const words = Array.from({ length: 120 }, (_, i) => `word${i}`);
  const posts = splitIntoPosts(`${words.join(" ")}.`, PLATFORMS.x);
  assert.ok(posts.length > 1);
  for (const post of posts) assert.ok(measureForX(post) <= 280);
  assert.equal(posts.join(" "), `${words.join(" ")}.`, "words are not cut");
});

test("A word longer than a post is split between characters", () => {
  const posts = splitIntoPosts("x".repeat(700), PLATFORMS.bluesky);
  assert.deepEqual(posts.map((post) => post.length), [300, 300, 100]);
});

test("A link is never cut between posts", () => {
  const url = "https://example.com/some/long/path";
  const text = `${"Lorem ipsum dolor sit amet. ".repeat(9)}See ${url} for more.`;
  const posts = splitIntoPosts(text, PLATFORMS.x);
  assert.ok(posts.length > 1);
  assert.ok(posts.some((post) => post.includes(url)));
});

test("Paragraph breaks inside a post are kept", () => {
  const text = "First paragraph.\n\nSecond paragraph.";
  assert.deepEqual(splitIntoPosts(text, PLATFORMS.x), [text]);
});

test("Numbered posts end in a counter and stay within the limit", () => {
  const posts = splitIntoPosts(createSentences(20), { ...PLATFORMS.x, numbering: true });
  assert.ok(posts.length > 1);
  posts.forEach((post, i) => {
    assert.ok(post.endsWith(` ${i + 1}/${posts.length}`), post);
    assert.ok(measureForX(post) <= 280);
  });
});

test("Numbering reserves room for two-digit counters when there are ten posts or more", () => {
  // One-letter words pack each post to within a character of the limit, so a counter that is
  // wider than the room reserved for it pushes a post over the limit.
  const posts = splitIntoPosts(`${"a ".repeat(1400)}end.`, { ...PLATFORMS.x, numbering: true });
  assert.ok(posts.length >= 10, `${posts.length} posts`);
  for (const post of posts) assert.ok(measureForX(post) <= 280, `${measureForX(post)}: ${post}`);
  assert.ok(posts.some((post) => measureForX(post) >= 279), "posts are packed to the limit");
  assert.ok(posts.at(-1).endsWith(` ${posts.length}/${posts.length}`));
});

const FRESH = { text: "", split: "off", numbering: false, loremCount: 5, loremUnit: "sentences" };
for (const [id, text, expected] of [
  ["nothing-saved", null, FRESH],
  ["broken-json", "{text", FRESH],
  [
    "saved",
    '{"text":"Hi","split":"bluesky","numbering":true,"loremCount":280,"loremUnit":"characters"}',
    { text: "Hi", split: "bluesky", numbering: true, loremCount: 280, loremUnit: "characters" },
  ],
  ["unknown-platform", '{"text":"Hi","split":"mastodon"}', { ...FRESH, text: "Hi" }],
  ["inherited-property-as-platform", '{"split":"toString","loremUnit":"constructor"}', FRESH],
  ["wrong-types", '{"text":5,"numbering":"yes","loremCount":"3"}', FRESH],
  ["lorem-count-over-unit-maximum", '{"loremCount":21,"loremUnit":"paragraphs"}', { ...FRESH, loremUnit: "paragraphs" }],
  ["lorem-count-zero", '{"loremCount":0}', FRESH],
]) {
  test(`The saved text and settings are read back from storage: ${id}`, () => {
    assert.deepEqual(parseState(text), expected);
  });
}

/** A deterministic stand-in for Math.random (Park–Miller), so failures can be reproduced. */
function createSeededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const OPENING = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

for (const [id, unit, count, expected] of [
  ["one-word", "words", 1, "Lorem."],
  ["five-words", "words", 5, "Lorem ipsum dolor sit amet."],
  ["one-sentence", "sentences", 1, OPENING],
  ["one-character", "characters", 1, "a"],
  ["two-characters", "characters", 2, "A."],
  ["opening-sentence-in-characters", "characters", OPENING.length, OPENING],
  ["zero", "words", 0, ""],
  ["negative", "sentences", -3, ""],
]) {
  test(`Lorem ipsum starts with the classic opening: ${id}`, () => {
    assert.equal(generateLoremIpsum({ unit, count, random: createSeededRandom(1) }), expected);
  });
}

test("Lorem ipsum of n words has exactly n words, ending in a period", () => {
  const random = createSeededRandom(7);
  for (let count = 1; count <= 300; count++) {
    const text = generateLoremIpsum({ unit: "words", count, random });
    assert.equal(calculateStats(text).words, count, text);
    assert.match(text, /^Lorem\b.*\.$/su);
  }
});

test("Lorem ipsum of n sentences has exactly n sentences", () => {
  const random = createSeededRandom(7);
  for (let count = 1; count <= 100; count++) {
    const text = generateLoremIpsum({ unit: "sentences", count, random });
    assert.equal(calculateStats(text).sentences, count, text);
    assert.ok(text.startsWith(OPENING));
  }
});

test("Lorem ipsum of n paragraphs has n paragraphs separated by blank lines", () => {
  const random = createSeededRandom(7);
  for (let count = 1; count <= 20; count++) {
    const paragraphs = generateLoremIpsum({ unit: "paragraphs", count, random }).split("\n\n");
    assert.equal(paragraphs.length, count);
    for (const paragraph of paragraphs) {
      const sentences = calculateStats(paragraph).sentences;
      assert.ok(sentences >= 4 && sentences <= 8, `${sentences} sentences: ${paragraph}`);
    }
  }
});

test("Lorem ipsum of n characters is exactly n characters and ends a sentence cleanly", () => {
  // Every length up to two posts and beyond, so every way the last words can fall is covered.
  const random = createSeededRandom(7);
  for (let count = 2; count <= 1500; count++) {
    const text = generateLoremIpsum({ unit: "characters", count, random });
    assert.equal(calculateStats(text).characters, count, text);
    assert.match(text, /\p{L}\.$/u, `ends in a word and a period: ${text}`);
    assert.doesNotMatch(text, /\s\s|\s\.|,\./u, `no doubled spaces or stray punctuation: ${text}`);
  }
});

test("Lorem ipsum is different each time after the opening sentence", () => {
  const first = generateLoremIpsum({ unit: "sentences", count: 5 });
  const second = generateLoremIpsum({ unit: "sentences", count: 5 });
  assert.notEqual(first, second);
});

for (const [unit, { max }] of Object.entries(LOREM_UNITS)) {
  test(`Lorem ipsum is capped at the largest amount: ${unit}`, () => {
    const capped = generateLoremIpsum({ unit, count: max + 1, random: createSeededRandom(3) });
    const atMax = generateLoremIpsum({ unit, count: max, random: createSeededRandom(3) });
    assert.equal(capped, atMax);
  });
}

for (const [id, text, start, end, separator, expected] of [
  ["into-empty", "", 0, 0, " ", "[L]"],
  ["at-end-after-word", "Hi", 2, 2, " ", "Hi [L]"],
  ["at-end-after-space", "Hi ", 3, 3, " ", "Hi [L]"],
  ["at-start-before-word", "Hi", 0, 0, " ", "[L] Hi"],
  ["inside-word", "Hello", 2, 2, " ", "He [L] llo"],
  ["replacing-selection", "Hi there you", 3, 8, " ", "Hi [L] you"],
  ["paragraph-after-text", "Hi.", 3, 3, "\n\n", "Hi.\n\n[L]"],
  ["paragraph-after-line-break", "Hi.\n", 4, 4, "\n\n", "Hi.\n\n[L]"],
  ["paragraph-after-trailing-space", "Hi. ", 4, 4, "\n\n", "Hi.\n\n[L]"],
  ["paragraph-before-text", "Hi.", 0, 0, "\n\n", "[L]\n\nHi."],
  ["paragraph-between-paragraphs", "A.\n\nB.", 3, 3, "\n\n", "A.\n\n[L]\n\nB."],
  ["paragraph-after-blank-lines", "A.\n\n\n", 5, 5, "\n\n", "A.\n\n\n[L]"],
]) {
  test(`Generated text is inserted at the cursor, apart from the text around it: ${id}`, () => {
    const result = insertIntoText(text, "[L]", start, end, separator);
    assert.equal(result.text, expected);
    assert.equal(result.text.slice(result.selectionStart, result.selectionEnd), "[L]");
  });
}

for (const [id, search, expected] of [
  ["text", "?text=Hello%20world.", "Hello world."],
  ["title-and-link", "?title=Example&url=https%3A%2F%2Fexample.com", "Example\n\nhttps://example.com"],
  ["link-already-in-text", "?text=Read%20https%3A%2F%2Fexample.com&url=https%3A%2F%2Fexample.com", "Read https://example.com"],
  ["title-repeated-in-text", "?title=News&text=News%20of%20today", "News of today"],
  ["all-three", "?title=T&text=Body&url=https%3A%2F%2Fx.co", "T\n\nBody\n\nhttps://x.co"],
  ["blank-parts-ignored", "?title=%20&text=Hi&url=", "Hi"],
  ["line-breaks-kept", "?text=One%0ATwo", "One\nTwo"],
  ["nothing-shared", "", null],
  ["other-query-only", "?utm_source=x", null],
]) {
  test(`Text shared from another app is read from the query string: ${id}`, () => {
    assert.equal(getSharedText(search), expected);
  });
}
