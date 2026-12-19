// End-to-end test in a real (headless) Chrome (PWA standards TEST-02, TEST-03): the service worker
// takes control, the version dialog and install prompt work, the app's feature works, it starts and
// works offline, a phone-width viewport has no horizontal scrolling, a new version arrives even
// while a CDN still serves the old asset-manifest.js, and a new version that fails to download
// leaves the current one running. Writes the README screenshot to docs/.
//
// Keep the PWA steps; replace the "feature" steps with your app's own.
//
// Usage: node scripts/browser-test.js   (needs Google Chrome; CHROME=/path/to/chrome to override,
//                                        HEADED=1 to watch)

import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { writeManifest } from "./build-manifest.js";
import { startServer } from "./serve.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "docs");
const appVersion = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;

writeManifest();
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({
  headless: !process.env.HEADED,
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }),
});
// English, whatever the machine's language: the steps below check English texts (UX-06).
const context = await browser.newContext({ locale: "en-US", viewport: { width: 1024, height: 720 } });
const page = await context.newPage();
const problems = [];
page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error" || /Content Security Policy|Refused to/.test(message.text())) {
    problems.push(`console: ${message.text()}`);
  }
});

const logStep = (name) => console.log(`• ${name}`);
/** A README screenshot, without toasts and without the focus ring the last click or key left behind. */
async function saveScreenshot(name) {
  await page.evaluate(() => {
    document.activeElement?.blur();
    for (const toast of document.querySelectorAll(".toast")) toast.remove();
  });
  await page.screenshot({ path: join(DOCS, name) });
}
const getText = () => page.evaluate(() => window.app.getState().text);
/** Waits until `selector` shows `text` (for updates that happen after an event, like a dialog's close). */
const waitForText = (selector, text) =>
  page.waitForFunction(([s, t]) => document.querySelector(s)?.textContent === t, [selector, text], { timeout: 5000 });
const SAMPLE = Array.from({ length: 12 }, (_, i) => `Sentence ${i + 1} is here to fill up a thread on X or Bluesky.`).join(" ");
const manifestPath = join(ROOT, "asset-manifest.js");
const realManifest = readFileSync(manifestPath, "utf8");

try {
  logStep("start page; the service worker takes control");
  await page.goto(base);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 20_000 });

  logStep("version dialog: latest version, install prompt, offline ready");
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    event.prompt = () => (window.prompted = true);
    event.userChoice = Promise.resolve({ outcome: "accepted" });
    dispatchEvent(event);
  });
  await page.click("#install");
  await page.waitForSelector('#install-dialog [data-version-status][data-state="latest"]');
  assert.equal(await page.isVisible("[data-update-now]"), false, '"Update now" is hidden on the latest version');
  const shown = await page.locator("[data-version-current]").textContent();
  assert.ok(shown.startsWith(`${appVersion} (build `), shown);
  await page.click("[data-install-now]");
  assert.equal(await page.evaluate(() => window.prompted), true, "native prompt shown");
  await page.waitForSelector('#install-dialog [data-offline-status][data-state="ready"]');
  await page.keyboard.press("Escape");

  logStep("feature: counts, splitting for X and Bluesky; the text and settings survive a reload");
  await page.fill("#text", "Hello world. How are you? 👍🏽");
  assert.equal(await page.textContent("#stat-characters"), "27");
  assert.equal(await page.textContent("#stat-non-whitespace"), "22");
  assert.equal(await page.textContent("#stat-words"), "5");
  assert.equal(await page.textContent("#stat-sentences"), "2");
  assert.equal(await page.isHidden("#posts-section"), true, "splitting is off by default");
  await page.fill("#text", SAMPLE);
  await page.check('#split input[value="x"]');
  const postsForX = await page.locator("#posts .post").count();
  assert.ok(postsForX > 1, "a long text splits into several posts");
  await page.check("#numbering");
  assert.match(await page.locator("#posts .post-text").first().textContent(), / 1\/\d+$/);
  await page.check('#split input[value="bluesky"]');
  assert.ok((await page.locator("#posts .post").count()) <= postsForX, "Bluesky posts are longer");
  await page.reload();
  assert.equal(await page.inputValue("#text"), SAMPLE);
  assert.equal(await page.isChecked('#split input[value="bluesky"]'), true);
  assert.equal(await page.isChecked("#numbering"), true);
  mkdirSync(DOCS, { recursive: true });
  await saveScreenshot("screenshot.png");

  logStep("feature: lorem ipsum of exactly 280 characters fits one X post; insert and undo");
  await page.click("#lorem");
  await page.fill("#lorem-count", "280");
  await page.selectOption("#lorem-unit", "characters");
  await page.click('#lorem-dialog button[value="replace"]');
  await waitForText("#stat-characters", "280");
  assert.equal(await page.textContent("#fit-x"), "280/280");
  await page.click("#lorem");
  assert.equal(await page.inputValue("#lorem-count"), "280", "the last choice is kept");
  await page.fill("#lorem-count", "0");
  await page.click('#lorem-dialog button[value="insert"]');
  assert.equal(await page.evaluate(() => document.querySelector("#lorem-dialog").open), true, "an invalid amount is refused");
  await page.fill("#lorem-count", "2");
  await page.selectOption("#lorem-unit", "paragraphs");
  await page.click('#lorem-dialog button[value="insert"]');
  const inserted = page.locator(".toast", { hasText: "Inserted 2 paragraphs" });
  await inserted.waitFor();
  assert.equal((await getText()).split("\n\n").length, 3, "two paragraphs added after the text");
  await inserted.locator("button").click();
  await waitForText("#stat-characters", "280"); // Undo restores the text

  logStep("feature: text shared from another app replaces the text, also offline; Undo brings the old one back");
  const beforeShare = await getText();
  await context.setOffline(true);
  await page.goto(`${base}?title=Shared&text=Hello%20from%20another%20app.`);
  assert.equal(await page.inputValue("#text"), "Shared\n\nHello from another app.");
  assert.equal(await page.evaluate(() => location.search), "", "the shared text leaves the address");
  await page.locator(".toast", { hasText: "Shared text received" }).locator("button").click();
  assert.equal(await getText(), beforeShare);
  await context.setOffline(false);

  logStep("offline: reload from the cache and use the feature");
  await context.setOffline(true);
  await page.reload();
  await page.fill("#text", `${SAMPLE} Written offline.`);
  assert.equal(await getText(), `${SAMPLE} Written offline.`);
  assert.match(await page.locator("#posts .post-text").last().textContent(), /Written offline\. \d+\/\d+$/);
  await context.setOffline(false);

  logStep("installed: the button shows the version, green when it is the latest");
  await page.evaluate(() => dispatchEvent(new Event("appinstalled")));
  assert.equal((await page.locator("#install .label").textContent()).trim(), `v${appVersion}`);
  await page.click("#install");
  await page.waitForSelector('#install[data-state="latest"] use[href="#i-check"]', { state: "attached" });
  await page.keyboard.press("Escape");

  logStep("phone width: no horizontal scrolling");
  await page.setViewportSize({ width: 360, height: 740 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(overflow, 0, "the page scrolls sideways on a phone");
  await saveScreenshot("screenshot-phone.png");
  await page.setViewportSize({ width: 1024, height: 720 });

  logStep("a new version behind a stale CDN arrives, and the page switches to it");
  writeFileSync(manifestPath, realManifest.replace(/"version": "[0-9a-f]+"/, '"version": "feedfeedfeed"'));
  // Like a CDN right after a deploy: the plain URL still gives the old copy; only URLs with a
  // query string (which the CDN has not cached) reach the new file.
  server.override = (path, search) => (path === "/asset-manifest.js" && !search ? realManifest : undefined);
  const reloaded = page.waitForEvent("load", { timeout: 30_000 });
  await page.click("#install"); // opening the dialog looks for a new version
  await reloaded; // nothing is open (isBusy() is false), so it switches by itself
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.click("#install");
  await page.waitForSelector('#install-dialog [data-version-status][data-state="latest"]');
  assert.match(await page.locator("[data-version-current]").textContent(), /build feedfee/);
  assert.equal(await page.inputValue("#text"), `${SAMPLE} Written offline.`, "the text survives the update");
  await page.keyboard.press("Escape");

  logStep("a new version that cannot be downloaded: a message, the current version keeps running");
  writeFileSync(manifestPath, realManifest.replace(/"version": "[0-9a-f]+"/, '"version": "deadbeefdead"'));
  server.override = (path, search) => (path === "/src/main.js" && search === "?v=deadbeefdead" ? null : undefined);
  await page.click("#install");
  await page.waitForSelector('#install-dialog [data-version-status][data-state="outdated"]');
  let reloadedAgain = false;
  page.once("load", () => (reloadedAgain = true));
  await page.click("[data-update-now]");
  await page.waitForSelector(".toast.error", { timeout: 30_000 });
  assert.match(await page.locator(".toast.error").last().textContent(), /could not be downloaded/);
  assert.equal(reloadedAgain, false, "no reload into the same old version");
  assert.equal((await page.textContent("[data-update-now]")).trim(), "Update now");
  assert.match(await page.locator("[data-version-current]").textContent(), /build feedfee/);
  await page.keyboard.press("Escape");

  logStep("language: a browser that prefers German gets the whole app in German");
  server.override = undefined;
  writeFileSync(manifestPath, realManifest);
  const german = await browser.newContext({ locale: "de-DE", viewport: { width: 360, height: 740 } });
  const germanPage = await german.newPage();
  germanPage.on("pageerror", (error) => problems.push(`page error (de): ${error.message}`));
  await germanPage.goto(base);
  assert.equal(await germanPage.getAttribute("html", "lang"), "de");
  assert.equal((await germanPage.textContent("#install .label")).trim(), "Installieren");
  assert.equal(await germanPage.textContent("#clear"), "Leeren");
  assert.equal(await germanPage.getAttribute("#text", "placeholder"), "Text hier eingeben oder einfügen …");
  await germanPage.fill("#text", "Eins. Zwei.");
  await germanPage.check('#split input[value="x"]');
  assert.equal(await germanPage.textContent("#posts-title"), "1 Beitrag für X");
  await germanPage.click("#lorem");
  await germanPage.fill("#lorem-count", "1234");
  await germanPage.selectOption("#lorem-unit", "characters");
  await germanPage.click('#lorem-dialog button[value="replace"]');
  await germanPage.locator(".toast", { hasText: "Ersetzt durch 1.234 Zeichen" }).waitFor();
  assert.equal(await germanPage.textContent("#stat-characters"), "1.234");
  const germanOverflow = await germanPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(germanOverflow, 0, "the German page scrolls sideways on a phone");
  await germanPage.click("#install");
  await germanPage.waitForSelector('#install-dialog [data-version-status][data-state="latest"]');
  assert.equal(await germanPage.textContent("#install-dialog [data-version-status] span"), "Du hast die neueste Version.");
  assert.equal(await germanPage.textContent("#install-dialog [data-check-again]"), "Erneut prüfen");
  await german.close();

  assert.deepEqual(problems, [], "no errors in the console");
  console.log("\nBrowser test passed. Screenshots in docs/.");
} catch (error) {
  mkdirSync(join(ROOT, "test-output"), { recursive: true });
  await page.screenshot({ path: join(ROOT, "test-output", "failure.png") }).catch(() => {});
  if (problems.length) console.error("Console problems:\n" + problems.join("\n"));
  throw error;
} finally {
  server.override = undefined;
  writeFileSync(manifestPath, realManifest);
  await browser.close();
  server.close();
}
