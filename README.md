# Touch Find

A touch-friendly find-on-page bar for Microsoft Edge, with big buttons that are easy to tap.

## Install

1. [Download touch-find.zip](docs/touch-find.zip?raw=true) and unzip it into a folder you'll keep.
2. Go to `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the unzipped folder, the one with `manifest.json` inside.
5. Select the **Extensions** icon next to the address bar and set Touch Find to show in the toolbar.

Keep the folder: Edge runs Touch Find from there.

## Use

Tap the Touch Find button and type what you're looking for. If you highlight a word first, the button searches for that word. Tap the button again, or the cross, to close the bar.

It doesn't work on Edge's own pages, the add-ons store or the PDF viewer, because Edge blocks extensions there.

## Privacy

Touch Find doesn't collect or send anything. It only runs on a page when you tap its button.

## What's in this repository

- `extension/` is the source code of the extension.
- `docs/` is the website, published with GitHub Pages. It includes the zip that people download.

### Releasing a new version

1. Change the files in `extension/` and raise `version` in `manifest.json`.
2. Zip the files inside `extension/` as `touch-find.zip`, and replace the copy in `docs/`.
3. Update the version number on both download buttons in `docs/index.html`.
4. If `find.js` changed, copy the new code into `docs/demo.js`, which runs the "Try it on this page" button. Keep the lines before and after it.

## Font licence

The website uses Atkinson Hyperlegible Next, under the SIL Open Font License. The licence is in `docs/atkinson-next-license.txt`.
