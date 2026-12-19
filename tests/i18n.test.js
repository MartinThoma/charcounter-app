// The language mechanism and the translations of the generic texts (PWA standards UX-06).
// Generic: copy unchanged into every app.
import assert from "node:assert/strict";
import { test } from "node:test";
import { detectLanguage, formatMessage, getLanguageTag } from "../src/i18n.js";
import { getButtonAppearance, getInstallSteps, INSTALL_MESSAGES } from "../src/install.js";
import { PWA_MESSAGES } from "../src/pwa-messages.js";
import { describeVersion } from "../src/update.js";

/** The {placeholders} and the HTML tags of a message, which every translation must keep. */
function getMessageShape(message) {
  const texts = typeof message === "object" ? Object.values(message) : [message];
  return texts.map((text) => ({
    placeholders: [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort(),
    tags: [...text.matchAll(/<\/?[a-z]+[^>]*>/g)].map((match) => match[0]).sort(),
  }))[0];
}

const ENGLISH = PWA_MESSAGES.en;
for (const [language, messages] of Object.entries(PWA_MESSAGES)) {
  test(`The generic texts are complete in every language: ${language}`, () => {
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(ENGLISH).sort());
  });

  test(`Translated generic texts keep the placeholders and markup of English: ${language}`, () => {
    for (const [key, message] of Object.entries(messages)) {
      assert.deepEqual(getMessageShape(message), getMessageShape(ENGLISH[key]), `${language}.${key}`);
      assert.notEqual(String(message).trim(), "", `${language}.${key} is empty`);
    }
  });
}

for (const [id, preferred, expected] of [
  ["exact", ["de"], "de"],
  ["region", ["de-AT", "en"], "de"],
  ["upper-case", ["EN-us"], "en"],
  ["underscore", ["fr_CA"], "fr"],
  ["traditional-chinese-gets-chinese", ["zh-TW"], "zh"],
  ["first-supported-wins", ["pt-BR", "es-MX", "de"], "es"],
  ["indonesian", ["id-ID"], "id"],
  ["unsupported-falls-back", ["pt-BR", "ja"], "en"],
  ["nothing-preferred", [], "en"],
]) {
  test(`The language is the browser's first preferred one the app has: ${id}`, () => {
    assert.equal(detectLanguage(Object.keys(PWA_MESSAGES), preferred), expected);
  });
}

test("Chinese is marked as Simplified Chinese for <html lang>", () => {
  assert.equal(getLanguageTag("zh"), "zh-Hans");
  assert.equal(getLanguageTag("de"), "de");
});

for (const [id, message, values, language, expected] of [
  ["placeholder", "Hello {name}", { name: "Ada" }, "en", "Hello Ada"],
  ["missing-value-kept", "Hello {name}", {}, "en", "Hello {name}"],
  ["number-english", "{count} posts", { count: 1234 }, "en", "1,234 posts"],
  ["number-german", "{count} Beiträge", { count: 1234 }, "de", "1.234 Beiträge"],
  ["plural-one", { one: "{count} post", other: "{count} posts" }, { count: 1 }, "en", "1 post"],
  ["plural-other", { one: "{count} post", other: "{count} posts" }, { count: 2 }, "en", "2 posts"],
  ["plural-zero-english", { one: "{count} post", other: "{count} posts" }, { count: 0 }, "en", "0 posts"],
  ["plural-zero-french", { one: "{count} message", other: "{count} messages" }, { count: 0 }, "fr", "0 message"],
  ["plural-chinese-other-only", { other: "{count} 条" }, { count: 1 }, "zh", "1 条"],
]) {
  test(`Messages are filled in for the language: ${id}`, () => {
    assert.equal(formatMessage(message, values, language), expected);
  });
}

test("Without translations the generic modules speak English", () => {
  assert.match(getInstallSteps("ios", "Tally"), /Add to Home Screen/);
  assert.equal(getInstallSteps("ios", "Tally"), getInstallSteps("ios", "Tally", INSTALL_MESSAGES));
  assert.equal(describeVersion({ app: "1.2.3", build: "abcdef123456" }), "1.2.3 (build abcdef1)");
});

test("The generic modules use the texts they are given", () => {
  const german = PWA_MESSAGES.de;
  assert.match(getInstallSteps("chromium", "Tally", german), /<b>Tally installieren<\/b>/);
  assert.equal(describeVersion({ app: "1.2.3", build: "abcdef123456" }, german), "1.2.3 (Build abcdef1)");
  const current = { app: "1.2.3", build: "abcdef123456" };
  const appearance = getButtonAppearance({ installed: false, result: "latest", current, messages: german });
  assert.equal(appearance.label, "Installieren");
  const installed = getButtonAppearance({ installed: true, result: "latest", current, messages: german });
  assert.match(installed.title, /: das ist die neueste Version$/);
});
