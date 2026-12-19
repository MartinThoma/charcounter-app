// "Install" button and version dialog (PWA standards INS-01 … INS-04). Generic: copy unchanged.
//
// Chromium browsers (Chrome, Edge, Android) fire `beforeinstallprompt`; the dialog then offers
// their own install prompt. Safari and Firefox have no such prompt, so the dialog shows the steps
// for the browser at hand. The dialog also shows which version runs here, whether it is the latest
// (update.js) and whether offline use is ready. Installed, the button stays: its label is then the
// version, green with a check mark when it is the latest, red with an update icon when there is a
// newer one.
//
// Markup it expects: see the #install button and #install-dialog in index.html.
// Its texts are INSTALL_MESSAGES; an app in another language passes its own (i18n.js, UX-06).

import { formatMessage } from "./i18n.js";
import { APP_NAME } from "./version.js";
import { describeVersion, UPDATE_MESSAGES } from "./update.js";

/** The texts this module shows, in English. {app} is the app's name; steps are HTML. */
export const INSTALL_MESSAGES = {
  stepsIos: 'Tap the <b>Share</b> button <span aria-hidden="true">(□↑)</span>, then <b>Add to Home Screen</b>.',
  stepsMacSafari: "In the menu bar, choose <b>File → Add to Dock</b>.",
  stepsFirefoxAndroid: 'Open the menu <span aria-hidden="true">(⋮)</span> and choose <b>Add to Home screen</b>.',
  stepsFirefox:
    "Firefox on the desktop can't install web apps on most systems. {app} still works offline in " +
    "this browser after the first visit; just open this address. To install it, open it in Chrome, Edge or Safari.",
  stepsChromium:
    "Use the install icon at the right end of the address bar, or the browser menu → <b>Install {app}</b> " +
    "(on Android: <b>Add to Home screen</b>). If it is already installed, open it from your apps.",
  stepsInsecure:
    "Installing and offline use need a secure connection. Open {app} through an " +
    "<b>https://</b> address, or on this computer through <b>localhost</b>.",
  statusChecking: "Looking for the latest version…",
  statusUpdating: "Downloading the new version… {app} reloads when it is ready.",
  statusLatest: "You have the latest version.",
  statusUnknown: "Can't reach the server to look for a newer version (offline?).",
  statusNewerVersion: "A newer version is available: {version}.",
  statusNewerReady: "A newer version is ready.",
  buttonInstall: "Install",
  buttonUpdate: "Update",
  buttonUpdating: "Updating…",
  buttonVersion: "v{version}",
  titleInstall: "Install {app}; version",
  titleNewer: "A newer version of {app} is available",
  titleInstalled: "{app} {version}: {note}",
  noteNewer: "a newer version is available",
  noteLatest: "this is the latest version",
  noteChecking: "looking for a newer version",
  noteUnknown: "can't look for a newer version",
  updateNow: "Update now",
  offlineUnavailable: "Offline use is not available on this connection.",
  offlinePending: "Preparing offline use…",
  offlineStatusReady: "Ready for offline use on this device.",
  installedToast: "{app} is installed. Open it from your apps; it works without internet.",
  notInstalledToast: "Not installed. You can install {app} later with the same button.",
};

const DEFAULT_MESSAGES = { ...UPDATE_MESSAGES, ...INSTALL_MESSAGES };

/** Which install steps fit this browser: "ios", "mac-safari", "firefox-android", "firefox", "chromium". */
export function detectPlatform(userAgent = navigator.userAgent, touchPoints = navigator.maxTouchPoints ?? 0) {
  const ios = /iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1);
  if (ios) return "ios";
  if (/Firefox\//.test(userAgent)) return /Android/.test(userAgent) ? "firefox-android" : "firefox";
  if (/Macintosh/.test(userAgent) && /Safari\//.test(userAgent) && !/Chrome\/|Chromium\/|Edg\//.test(userAgent)) {
    return "mac-safari";
  }
  return "chromium";
}

const STEP_KEYS = {
  ios: "stepsIos",
  "mac-safari": "stepsMacSafari",
  "firefox-android": "stepsFirefoxAndroid",
  firefox: "stepsFirefox",
  chromium: "stepsChromium",
};

/** The install steps for a platform of detectPlatform(), as HTML. */
export function getInstallSteps(platform, appName = APP_NAME, messages = DEFAULT_MESSAGES) {
  return formatMessage(messages[STEP_KEYS[platform]], { app: appName });
}

const STATUS_KEYS = { checking: "statusChecking", latest: "statusLatest", unknown: "statusUnknown" };

/**
 * What the button shows: { label, icon, state, title }. `state` picks the style: "latest" (green)
 * and "outdated" (red) for the installed app, "update" (the dot) when a newer version exists but
 * the app is not installed, "plain" otherwise. `result`, `current` and `updating` are those of
 * updates.getStatus().
 */
export function getButtonAppearance({ installed, result, current, updating, messages = DEFAULT_MESSAGES }) {
  const say = (key, values = {}) => formatMessage(messages[key], { app: APP_NAME, ...values });
  const outdated = result === "outdated";
  if (!installed) {
    return {
      label: say(updating ? "buttonUpdating" : outdated ? "buttonUpdate" : "buttonInstall"),
      icon: "i-install",
      state: outdated ? "update" : "plain",
      title: say(outdated ? "titleNewer" : "titleInstall"),
    };
  }
  const version = describeVersion(current, messages);
  const [icon, state, noteKey] = outdated
    ? ["i-update", "outdated", "noteNewer"]
    : result === "latest"
      ? ["i-check", "latest", "noteLatest"]
      : // Not known (yet): neither green nor red.
        ["i-install", "plain", result === "checking" ? "noteChecking" : "noteUnknown"];
  return {
    label: updating ? say("buttonUpdating") : say("buttonVersion", { version: current.app }),
    icon,
    state,
    title: say("titleInstalled", { version, note: say(noteKey) }),
  };
}

/**
 * `updates` is the object of startUpdates() (update.js). The button opens a dialog with the
 * version that runs here, the latest one and "Update now", and with the way to install.
 * `messages` replaces texts of INSTALL_MESSAGES and UPDATE_MESSAGES (all of them for another language).
 */
export function startInstallButton({ button, dialog, toast, updates, messages = {} }) {
  const texts = { ...DEFAULT_MESSAGES, ...messages };
  const say = (key, values = {}) => formatMessage(texts[key], { app: APP_NAME, ...values });
  const standalone = matchMedia("(display-mode: standalone)");
  let deferredPrompt = null;
  let wasInstalled = false;
  const isInstalled = () => wasInstalled || standalone.matches || navigator.standalone === true;
  const label = button.querySelector(".label");
  const icon = button.querySelector("use");
  const installNow = dialog.querySelector("[data-install-now]");

  function refreshButton() {
    const appearance = getButtonAppearance({ ...updates.getStatus(), installed: isInstalled(), messages: texts });
    label.textContent = appearance.label;
    icon.setAttribute("href", `#${appearance.icon}`);
    button.dataset.state = appearance.state;
    button.title = appearance.title;
    dialog.querySelector("[data-install-section]").hidden = isInstalled();
    installNow.hidden = deferredPrompt === null;
  }

  function showVersion(status = updates.getStatus()) {
    refreshButton();
    dialog.querySelector("[data-version-current]").textContent = describeVersion(status.current, texts);
    const line = dialog.querySelector("[data-version-status]");
    line.dataset.state = status.updating ? "checking" : status.result;
    line.querySelector("span").textContent = status.updating
      ? say("statusUpdating")
      : status.result === "outdated"
        ? status.latest
          ? say("statusNewerVersion", { version: describeVersion(status.latest, texts) })
          : say("statusNewerReady")
        : say(STATUS_KEYS[status.result]);
    const updateNow = dialog.querySelector("[data-update-now]");
    updateNow.hidden = status.result !== "outdated";
    updateNow.disabled = Boolean(status.updating);
    updateNow.textContent = say(status.updating ? "buttonUpdating" : "updateNow");
    dialog.querySelector("[data-check-again]").disabled = Boolean(status.updating);
  }

  addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // show our button instead of the browser's mini-infobar
    deferredPrompt = event;
    refreshButton();
  });
  addEventListener("appinstalled", () => {
    deferredPrompt = null;
    wasInstalled = true;
    refreshButton();
    dialog.close?.();
    toast(say("installedToast"));
  });
  standalone.addEventListener("change", refreshButton);

  installNow.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    const prompt = deferredPrompt;
    deferredPrompt = null; // a prompt can only be shown once
    refreshButton();
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome !== "accepted") toast(say("notInstalledToast"));
  });
  dialog.querySelector("[data-update-now]").addEventListener("click", () => updates.apply());
  dialog.querySelector("[data-check-again]").addEventListener("click", () => {
    showVersion({ ...updates.getStatus(), result: "checking" });
    updates.check().then(showVersion);
  });

  button.addEventListener("click", async () => {
    showVersion();
    updates.check().then(showVersion);
    await openDialog(dialog, texts);
  });

  refreshButton();
  return {
    /** Call when the answer of updates.getStatus() changed. */
    refresh() {
      if (dialog.open) showVersion();
      else refreshButton();
    },
  };
}

async function openDialog(dialog, texts) {
  const steps = dialog.querySelector("[data-install-steps]");
  const status = dialog.querySelector("[data-offline-status]");
  // The texts are the app's own (no user input), so they may contain markup.
  steps.innerHTML = getInstallSteps(detectPlatform(), APP_NAME, texts);
  if (!window.isSecureContext || !("serviceWorker" in navigator)) {
    steps.innerHTML = formatMessage(texts.stepsInsecure, { app: APP_NAME });
    setStatus(status, "unavailable", texts.offlineUnavailable);
    dialog.showModal();
    return;
  }
  setStatus(status, "pending", texts.offlinePending);
  dialog.showModal();
  await navigator.serviceWorker.ready;
  setStatus(status, "ready", texts.offlineStatusReady);
}

function setStatus(element, state, text) {
  element.dataset.state = state;
  element.querySelector("span").textContent = text;
}
