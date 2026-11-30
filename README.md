# Epic Stickman (`epic-stickman`)

A custom [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) 2D cinematic stick-figure animation style and Canvas 2D engine—built from a blank page with techniques from `stick-explainer`, borrowing facial acting grammar from `scifi-toon` and directional rim-light / multi-plane lighting from `cel-anime-80s`.

![Epic Stickman Style Frame](style/styleframe.jpg)

## Visual Highlights
- **Directional Warm Rim Light**: Pure near-black stick figures carved out by an offset warm-cream rim silhouette (`#F3DDA8`).
- **Minimalist White Acting**: Expressive stark-white parametric facial rig (brows, eyes, lids, mouths, blinks, glasses, hair accessories) paired with flat-shaded everyday garments.
- **2D Shallow Depth-of-Field**: Multi-plane flat-vector architectural sets with shot-driven Gaussian background blur, practical lamp/candle halos, volumetric night streetlamp cones, steam, and rain.
- **Native Storytelling Moves**: Diegetic floating above-head status badges, 2D rack-focus close-ups, POV 5-fingered silhouette hand inserts, and dark-navy (`#1A2438`) conceptual cutaways.
- **Dual-Format Responsive Framing**: Default `1920×1080` (16:9, 30 fps) with built-in safe-zone adaptation for `1080×1920` (9:16 Shorts/Reels via `--size 1080x1920`).

## Repository Structure
- `style/STYLE.md` — Complete 11-section Lemo-Opuscar style specification
- `style/style.json` — Lemo-Opuscar custom style metadata
- `style/CHANGES.md` — Design decisions vs. `stick-explainer` technique base
- `style/styleframe.jpg` — Approved 16:9 style frame
- `engine/rig.js` — Rim-lit character rig, wardrobe presets, parametric white faces, POV hand & floating badges
- `engine/sets.js` — Multi-plane café, rainy night street, and dark-navy cutaway renderers with 2D DoF blur
- `engine/hud.js` — Responsive 16:9 / 9:16 timestamps, thought pills, and safe-zone captions
- `index.html` — Live Lemo-Opuscar `render(t)` entry point (`?scene=styleframe|closeup|street|phone|cutaway`)
- `fonts/` — Self-hosted OFL fonts (`Barlow Condensed`, `Montserrat`)

## Quick Preview (with Lemo-Opuscar)
```sh
cd ~/lemo-opuscar
node core/render/still.mjs /path/to/epic-stickman 1.2
node core/render/still.mjs /path/to/epic-stickman 1.2 --q "scene=closeup"
node core/render/still.mjs /path/to/epic-stickman 1.2 --size 1080x1920
```
