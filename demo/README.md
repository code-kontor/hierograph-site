# Landing-page demo video

The clip on the landing page (`src/assets/demo.mp4`) is a scripted recording, so it
can be made again at any time with the same timing:

```bash
npm run demo
```

| File | Does |
|------|------|
| `stage.html` | The stage: a terminal scene, a browser window with the live web UI, callouts, a smoothly animated cursor and the end card. |
| `record.mjs` | Drives the stage in Chrome with Playwright and captures 2× frames with Chrome's screencast into `out/` (git-ignored). The storyboard is the middle part of this file. |
| `encode.sh` | Encodes the frames into `src/assets/demo.mp4` (1920×1200, H.264, no audio) and `src/assets/demo-poster.jpg`. |

Needs Google Chrome, `ffmpeg` and a running Hierograph server that serves Hierograph
itself at `http://localhost:8765`, with the project view `multi-modules-no-test`. The
web UI and its numbers are real. The terminal scene is a re-enactment of asking an agent,
not a capture of a real session.
