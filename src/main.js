// Entry point: wires the app's UI to its model, and the generic install and update modules.

import { startInstallButton } from "./install.js";
import {
  calculateStats,
  generateLoremIpsum,
  insertIntoText,
  LOREM_UNITS,
  parseState,
  PLATFORMS,
  splitIntoPosts,
} from "./model.js";
import { showToast } from "./toast.js";
import { describeVersion, startUpdates } from "./update.js";

const STORAGE_KEY = "char-counter";
const $ = (id) => document.getElementById(id);
const numberFormat = new Intl.NumberFormat();

let state = parseState(localStorage.getItem(STORAGE_KEY));
let posts = [];

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function changeState(changes) {
  state = { ...state, ...changes };
  saveState();
  render();
}

function render() {
  const { text } = state;
  const stats = calculateStats(text);
  $("stat-characters").textContent = numberFormat.format(stats.characters);
  $("stat-non-whitespace").textContent = numberFormat.format(stats.nonWhitespace);
  $("stat-words").textContent = numberFormat.format(stats.words);
  $("stat-sentences").textContent = numberFormat.format(stats.sentences);

  for (const [key, platform] of Object.entries(PLATFORMS)) {
    const length = platform.measure(text);
    const fit = $(`fit-${key}`);
    fit.textContent = `${numberFormat.format(length)}/${platform.limit}`;
    fit.classList.toggle("over", length > platform.limit);
  }

  $("clear").disabled = text === "";
  $("numbering").checked = state.numbering;
  document.querySelector(`#split input[value="${state.split}"]`).checked = true;
  renderPosts();
}

function renderPosts() {
  const platform = PLATFORMS[state.split];
  $("posts-section").hidden = !platform;
  if (!platform) {
    posts = [];
    return;
  }
  posts = splitIntoPosts(state.text, { ...platform, numbering: state.numbering });
  $("posts-title").textContent =
    posts.length === 0 ? `No posts yet` : `${posts.length} ${posts.length === 1 ? "post" : "posts"} for ${platform.name}`;
  $("posts").replaceChildren(...posts.map((post, index) => createPostItem(post, index, platform)));
}

function createPostItem(post, index, platform) {
  const item = document.createElement("li");
  item.className = "post";
  const body = document.createElement("p");
  body.className = "post-text";
  body.textContent = post;
  const footer = document.createElement("div");
  footer.className = "post-meta";
  const length = document.createElement("span");
  length.textContent = `${index + 1} · ${platform.measure(post)}/${platform.limit}`;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "button small";
  copy.dataset.copy = String(index);
  copy.innerHTML = '<svg aria-hidden="true"><use href="#i-copy"/></svg><span>Copy</span>';
  copy.setAttribute("aria-label", `Copy post ${index + 1}`);
  footer.append(length, copy);
  item.append(body, footer);
  return item;
}

async function copyPost(index) {
  try {
    await navigator.clipboard.writeText(posts[index]);
    showToast(`Post ${index + 1} copied`, { duration: 2000 });
  } catch {
    showToast("Could not copy. Select the text and copy it by hand.", { error: true });
  }
}

$("text").value = state.text;
$("text").addEventListener("input", (event) => changeState({ text: event.target.value }));
$("split").addEventListener("change", (event) => changeState({ split: event.target.value }));
$("numbering").addEventListener("change", (event) => changeState({ numbering: event.target.checked }));
$("posts").addEventListener("click", (event) => {
  const button = event.target.closest("[data-copy]");
  if (button) copyPost(Number(button.dataset.copy));
});
/** Replaces the whole text, with an Undo in a toast that says `message`. */
function replaceTextWithUndo(text, message, cursor = text.length) {
  const previous = state.text;
  $("text").value = text;
  changeState({ text });
  $("text").focus();
  $("text").setSelectionRange(cursor, cursor);
  showToast(message, {
    action: {
      label: "Undo",
      run: () => {
        $("text").value = previous;
        changeState({ text: previous });
      },
    },
  });
}

$("clear").addEventListener("click", () => replaceTextWithUndo("", "Text cleared"));

function updateLoremLimit() {
  $("lorem-count").max = String(LOREM_UNITS[$("lorem-unit").value].max);
}

$("lorem").addEventListener("click", () => {
  $("lorem-count").value = String(state.loremCount);
  $("lorem-unit").value = state.loremUnit;
  updateLoremLimit();
  $("lorem-dialog").showModal();
});
$("lorem-unit").addEventListener("change", updateLoremLimit);
$("lorem-dialog").addEventListener("close", () => {
  const action = $("lorem-dialog").returnValue;
  $("lorem-dialog").returnValue = "";
  if (action !== "insert" && action !== "replace") return;
  const count = Number($("lorem-count").value);
  const unit = $("lorem-unit").value;
  state = { ...state, loremCount: count, loremUnit: unit };
  const lorem = generateLoremIpsum({ count, unit });
  const amount = `${numberFormat.format(count)} ${LOREM_UNITS[unit].label}`;
  if (action === "replace") {
    replaceTextWithUndo(lorem, `Replaced with ${amount}`);
    return;
  }
  const field = $("text");
  const separator = unit === "paragraphs" ? "\n\n" : " ";
  const result = insertIntoText(state.text, lorem, field.selectionStart, field.selectionEnd, separator);
  replaceTextWithUndo(result.text, `Inserted ${amount}`, result.selectionEnd);
});

let install = null;
const updates = startUpdates({
  // The text is saved on every keystroke, so an update may reload at any time without losing it.
  isBusy: () => false,
  confirmLoss: () => true,
  onChange: (status) => {
    install?.refresh();
    $("version").textContent = `Version ${describeVersion(status.current)}`;
  },
  toast: showToast,
});
install = startInstallButton({ button: $("install"), dialog: $("install-dialog"), toast: showToast, updates });

render();
requestAnimationFrame(() => document.documentElement.classList.add("ready"));
// For the browser test and debugging; not used by the app itself.
window.app = { getState: () => state, getStats: () => calculateStats(state.text), getPosts: () => posts };
