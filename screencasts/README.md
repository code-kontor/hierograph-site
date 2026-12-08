# Recreate the screencasts after UI changes

Every clip, the header screenshot, the comparison images and the landing-page demo are
scripted recordings of the live web UI. When the UI changes, record them all again.

## Before you begin

- Google Chrome and `ffmpeg` are installed, and `npm install` has run.
- A Hierograph server serves Hierograph itself at `http://localhost:8765`, with the
  graph loaded and the project view `multi-modules-no-test` defined.

## Record everything

```bash
npm run screencasts        # the web UI clips and the header screenshot, about 10 minutes
npm run demo               # the landing-page demo
node diagrams/render.mjs   # the comparisons on the Views and Restructuring views pages
```

To record only some clips or stills, name them:

```bash
node screencasts/record.mjs cast-pick,cast-ignore,header
```

## What you get

| Output | Recorded by |
|--------|-------------|
| `src/assets/web-ui/` (`cast-header`, `cast-status`, `cast-views`, `header.png`) | `screencasts/record.mjs` |
| `src/assets/dependency-explorer/` (the other `cast-*` clips) | `screencasts/record.mjs` |
| `src/assets/demo.mp4`, `src/assets/demo-poster.jpg` | `demo/record.mjs` and `demo/encode.sh` |
| `src/assets/views/views-comparison.png`, `src/assets/restructuring-views/restructuring-comparison.png` | `diagrams/render.mjs`, with `diagrams/comparison.html` |

Each clip comes with a poster (`cast-*.jpg`). The working frames go to
`screencasts/out/` and `demo/out/`, both git-ignored. The comparison images keep their
tree screenshots in `diagrams/shots/`.

## Check the result

1. Watch the clips on the pages: `npx astro dev --background`, then open
   `/web-ui/overview/`, `/web-ui/dependency-explorer/` and the landing page. Look at
   the comparison images on `/concepts/views/` and `/concepts/restructuring-views/`:
   both trees complete, the right rows expanded. The report table on the Restructuring
   views page comes from the server's answer to `define_view`; check it too.
2. Check that the text still matches the clips: labels, counts such as
   **33 of 481 dependencies**, and captions.
3. If the dev server shows an image as not found after a recording, restart it:
   `npx astro dev stop`, then `npx astro dev --background`.

## If a recording fails

- **A locator no longer matches**: the scripts find elements by their accessible
  names, such as `Expand hierograph-server` or `Hierarchy view`. Find the new name in
  the UI and update `screencasts/record.mjs` or `demo/record.mjs`.
- **The wrong nodes are selected**: the node ids at the top of both scripts belong to
  Hierograph's graph. If they change, select the nodes in the UI again and copy the ids
  from the URL.
- **A comparison misses a row**: `diagrams/render.mjs` expands rows by name. If the
  views or the modules change, update the names in the script.
- **A poster shows the wrong moment**: change the clip's `posterAt` in
  `screencasts/record.mjs`, or the `-ss` time in `demo/encode.sh`.
