// The app's own texts (src/messages.js). Keep this test when you replace the texts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MESSAGES } from "../src/messages.js";
import { PWA_MESSAGES } from "../src/pwa-messages.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
// Unique, because plural forms repeat them and some languages have fewer forms than English.
const getPlaceholders = (message) =>
  [...new Set([...JSON.stringify(message).matchAll(/\{(\w+)\}/g)].map((match) => match[1]))].sort().join(",");

for (const [language, messages] of Object.entries(MESSAGES)) {
  test(`The app's texts are complete and keep their placeholders: ${language}`, () => {
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(MESSAGES.en).sort());
    for (const [key, message] of Object.entries(messages)) {
      assert.equal(getPlaceholders(message), getPlaceholders(MESSAGES.en[key]), `${language}.${key}`);
    }
  });
}

test("Every text the page marks for translation has a message", () => {
  const keys = [...html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(keys.length > 0);
  for (const key of keys) assert.ok(key in MESSAGES.en || key in PWA_MESSAGES.en, `no message "${key}"`);
});

test("Every language of the app has the generic texts too", () => {
  for (const language of Object.keys(MESSAGES)) assert.ok(language in PWA_MESSAGES, language);
});
