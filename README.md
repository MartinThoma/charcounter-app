# Char Counter

Count the characters, characters without spaces, words and sentences of a text, and split it
into posts that fit on X (280) or Bluesky (300). The text stays on your device, nothing is sent
anywhere, and after the first visit Char Counter works offline. It can be installed as an app on
phones and desktops.

![Char Counter with a text split into posts for Bluesky](docs/screenshot.png)

## Features

- **Counts** characters (as you see them: 👍🏽 is one), characters without whitespace, words and
  sentences, live while you type.
- **Fits X / Bluesky?** The length of the whole text as X and Bluesky count it is always visible.
  X counts Chinese, Japanese and Korean characters and every emoji as 2, and every link as 23.
- **Split into posts** for X or Bluesky: whole sentences are packed into as few posts as possible.
  A sentence too long for one post is split between words. Optionally numbered (" 1/3"), with the
  counter counted against the limit. Each post has a Copy button.
- **Lorem ipsum** generator: words, sentences, paragraphs or exactly n characters (handy to try
  the 280/300 limits), inserted at the cursor or replacing the text.
- **Share into it**: once installed on Android or ChromeOS, Char Counter appears in the system's
  Share menu, so text or a link from any app lands right in the counter.
- The text and settings are saved as you type.
- **Install** as an app (button in the top bar): opens in its own window and works without
  internet. Chrome, Edge and Android show their install prompt; on Safari and Firefox the button
  explains the steps.
- **Version and updates**: the same button shows which version runs and whether it is the latest.
- **In your language**: English, German, French, Spanish, Indonesian or Chinese (Simplified),
  following the browser's language settings; English for any other language.
- Light and dark mode, phone to desktop.

## Development

No build step: the files in this repository are the app. Node.js 22 or later is needed for the
development tools only.

| command             | does                                                               |
|---------------------|--------------------------------------------------------------------|
| `make run`          | serve the app at http://localhost:8000/ and on the local network   |
| `make test`         | unit tests                                                         |
| `make install`      | install Playwright (once), for the browser test and the icons      |
| `make test-browser` | end-to-end test in headless Chrome; updates the screenshots        |
| `make check`        | check the app against the PWA standards                            |
| `make manifest`     | rewrite `asset-manifest.js` after changing files                   |
| `make icons`        | render `icons/*.svg` into the PNG icons                            |

On another device in the network the app works over `http://`, but installing and offline use
need `https://` or `localhost`.

## Deploy

Copy the repository (without `node_modules/`) to any static web server with HTTPS, or enable GitHub
Pages for the default branch. No server configuration is needed: installed copies pick up a new
version even when a CDN still caches the old files.

## License

MIT
