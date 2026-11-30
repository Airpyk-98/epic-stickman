# Epic Stickman Demo — *The 30-Meter Secret Inside Giza*

One example among many. Don't reuse its story, arc, shots, props or timings.

## Overview
- **Format:** `1920×1080` (16:9), 24 fps, `8:30` (`510 s`), silent-caption + procedural score & foley (`-14.0 LUFS`, `-1.6 dBFS` peak).
- **Narrative grammar:** Profound cold-open conflict followed by five escalating **BUT / THEREFORE** open loops (~1m30s intervals), backed by researched primary sources (`demo/FACTS.md`) and dry visual humour.
- **Storyboard & Poster:** `demo/storyboard.jpg` (9 key shots), `demo/poster.jpg` (opening hook frame).

## Techniques to Reuse
- `demo/engine/rig.js` — rim-lit near-black stick-figure skeleton, wardrobe presets, stark-white parametric face acting, diegetic floating status badges, and POV 5-fingered silhouette hands.
- `demo/engine/giza_sets.js` — `drawCachedBg()` offscreen Gaussian-blurred plate caching (cuts per-frame Canvas render time below 1 ms for multi-minute films) + dynamic particle/lighting overlays.
- `demo/engine/hud.js` — responsive 16:9 / 9:16 layout metrics, corner timestamps, thought pills, and 2-line balanced auto-wrapping captions.
- `demo/engine/film.js` — shared pure `renderFrame(ctx, W, H, t)` module consumed identically by browser preview (`demo/index.html`) and native Skia rendering (`demo/render_fast.mjs`).
- `demo/render_fast.mjs` — `@napi-rs/canvas` native Skia C++ zero-copy raw-RGBA parallel pipe to `ffmpeg` (~45 fps aggregate on 2 CPU cores for long-form 1080p builds).
- `demo/mix.py` — procedural Rhodes electric piano, muted marimba, warm harmonic bass, brushed percussion, tactile foley from `events.json`, and 7 hard-cut dead silences.

## Rebuilding
```sh
cd demo && npm install
sh build.sh
```
