// Languages (PWA standards UX-06). Generic: copy unchanged into every app.
//
// An app in several languages picks one from the browser's preferred languages
// (navigator.languages, which follows the system or browser settings), translates the page's
// static texts through data-i18n attributes, and passes the generic texts of that language
// (pwa-messages.js) to startUpdates() and startInstallButton(). Everything stays in this one
// language until the next start; there is no switcher, so there is nothing to save.
//
// Messages are strings with {name} placeholders, or for counted things an object with plural
// forms ({ one: "{count} post", other: "{count} posts" }) chosen with Intl.PluralRules.

// The value for <html lang>: the language with the script where the language code alone is not
// enough (Chinese here is Simplified Chinese, which also makes the browser pick fitting glyphs).
const LANGUAGE_TAGS = { zh: "zh-Hans" };

/**
 * The first of `preferred` (BCP 47 tags such as "de-AT") that `supported` (language codes such
 * as "de") has, matched by language and ignoring region and case; otherwise `fallback`.
 */
export function detectLanguage(supported, preferred = globalThis.navigator?.languages ?? [], fallback = "en") {
  for (const tag of preferred) {
    const language = String(tag).toLowerCase().split(/[-_]/)[0];
    if (supported.includes(language)) return language;
  }
  return fallback;
}

/** The tag for <html lang> of a language code from detectLanguage(). */
export function getLanguageTag(language) {
  return LANGUAGE_TAGS[language] ?? language;
}

/**
 * `message` with every {name} replaced by values[name]. Numbers are formatted for `language`
 * (1,234 or 1.234). A message with plural forms picks the form for values.count.
 */
export function formatMessage(message, values = {}, language = "en") {
  let text = message;
  if (message && typeof message === "object") {
    const form = new Intl.PluralRules(language).select(Number(values.count ?? 0));
    text = message[form] ?? message.other;
  }
  const numbers = new Intl.NumberFormat(language);
  return String(text).replace(/\{(\w+)\}/g, (placeholder, name) => {
    const value = values[name];
    if (value === undefined) return placeholder;
    return typeof value === "number" ? numbers.format(value) : String(value);
  });
}

/**
 * Translates the static texts under `root`: data-i18n="key" sets the text, data-i18n-title,
 * data-i18n-aria-label and data-i18n-placeholder set those attributes. Keys `messages` does not
 * have keep the text in the HTML. `values` fills placeholders such as {app}.
 */
export function translatePage(root, messages, values = {}, language = "en") {
  const translate = (key) => (key in messages ? formatMessage(messages[key], values, language) : null);
  for (const element of root.querySelectorAll("[data-i18n]")) {
    const text = translate(element.dataset.i18n);
    if (text !== null) element.textContent = text;
  }
  for (const [attribute, name] of [
    ["title", "i18nTitle"],
    ["aria-label", "i18nAriaLabel"],
    ["placeholder", "i18nPlaceholder"],
  ]) {
    for (const element of root.querySelectorAll(`[data-i18n-${attribute}]`)) {
      const text = translate(element.dataset[name]);
      if (text !== null) element.setAttribute(attribute, text);
    }
  }
}

/** Sets <html lang> and translates the page: the whole switch to `language` in one call. */
export function applyLanguage(language, messages, values = {}) {
  document.documentElement.lang = getLanguageTag(language);
  translatePage(document, messages, values, language);
}
