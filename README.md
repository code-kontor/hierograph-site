# Hierograph documentation site

The documentation site for [Hierograph](https://github.com/code-kontor/hierograph),
built with [Astro Starlight](https://starlight.astro.build).

## Commands

| Command           | Does                                        |
|-------------------|---------------------------------------------|
| `npm install`     | Installs dependencies.                      |
| `npm run dev`     | Starts the dev server at `localhost:4321`.  |
| `npm run build`   | Builds the site into `./dist/`.             |
| `npm run preview` | Serves the built site locally.              |

## Layout

```
src/content/docs/        Pages (Markdown/MDX); the path is the URL
  getting-started/       What it is, setup (with your agent, manually), first questions
  concepts/              How it works, model, views, restructuring, keeping current
  web-ui/                The web UI and the Dependency explorer
  reference/             Tools, skills, view documents, plugins, limitations
  guides/                Drafts, hidden from the site (draft: true)
src/components/          Screencast, DemoVideo (landing page), Exchange (agent
                         session on "Your first questions"), Embed (guides only)
src/assets/              Logos, images, screencasts and the demo, by page
src/styles/custom.css    Brand accent, image frames, lightbox, prompt boxes
public/lightbox.js       Opens images and screencasts in a lightbox
public/examples/         Example page for the hidden layered-graph guide
screencasts/, demo/      Recorders for the screencasts and the landing-page demo
diagrams/                Renderer for the comparison images
astro.config.mjs         Site config, sidebar and redirects
```

The guides describe the skill-based visualizations (DSM, layered graph, structure
map) that the web UI replaces. They stay in the repository as drafts, and so do
`Embed.astro` and `public/examples/`, which only they use.

## Screencasts of the web UI

The short clips in `src/assets/web-ui/` and `src/assets/dependency-explorer/` (`cast-*.mp4`, each with its poster
`cast-*.jpg`) are scripted recordings, with a drawn cursor, of a running Hierograph server
that serves Hierograph itself (`http://localhost:8765`), in the project view
`multi-modules-no-test`. Record them again after the UI changes:

```bash
npm run screencasts                                   # all of them
node screencasts/record.mjs cast-pick,cast-ignore     # some
```

Every clip is cropped to the full width of the window, so they all show the UI at the same
zoom. Recording needs Google Chrome and `ffmpeg`. The node ids in `screencasts/record.mjs`
belong to that graph; if they change, select the nodes in the UI again and copy the ids
from the URL.

After a UI change, follow [screencasts/README.md](screencasts/README.md): it records
everything, the landing-page demo included, and lists what to check afterwards.

## Diagrams

The comparison images on the Views and Restructuring views pages show the web UI's own
hierarchy tree in two views, side by side, with a labeled arrow
(`diagrams/comparison.html`, with IBM Plex from `diagrams/fonts/`, SIL Open Font
License). `diagrams/render.mjs` takes the screenshots from the running server at
`http://localhost:8765`, like the screencasts. It first defines the restructuring view
`diagrams/extract-detail.json` there, as a runtime view. Render after an edit or a UI
change:

```bash
node diagrams/render.mjs                             # both images
node diagrams/render.mjs restructuring-comparison    # one
```
