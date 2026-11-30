# Epic Stickman (`epic-stickman`)

A reusable [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) custom style and Canvas 2D + native Skia animation engine for cinematic 2D stick-figure storytelling ("What If" scenarios, narrative explainers, and long-form YouTube essays).

Built from a blank page with techniques from `stick-explainer`, borrowing facial acting grammar from `scifi-toon` and directional rim-light / multi-plane lighting from `cel-anime-80s`.

![Epic Stickman Style Frame](style/styleframe.jpg)

## Visual & Technical Highlights
- **Directional Warm Rim Light**: Pure near-black stick figures carved out by an offset warm-cream rim silhouette (`#F3DDA8`).
- **Minimalist White Acting**: Expressive stark-white parametric facial rig (brows, eyes, lids, mouths, blinks, glasses, hair accessories) paired with flat-shaded everyday outfits.
- **2D Shallow Depth-of-Field (Cached Plates)**: Offscreen Gaussian-blurred architectural plates (`drawCachedBg`) paired with sharp foreground framing, practical lamp/candle halos, volumetric night cones, and weather/particle overlays.
- **Native Storytelling Moves**: Diegetic floating above-head status badges, 2D rack-focus reactions, POV 5-fingered silhouette hand inserts, and dark-navy (`#1A2438`) conceptual cutaways.
- **Dual-Format Responsive Framing**: Default `1920×1080` (16:9) with built-in safe-zone adaptation for `1080×1920` (9:16 Shorts/Reels via `--size 1080x1920`) and 2-line balanced auto-wrapping captions.
- **Fast Long-Form Skia Renderer (`demo/render_fast.mjs`)**: Runs the exact same `renderFrame(ctx, W, H, t)` Canvas 2D code natively via `@napi-rs/canvas` -> raw RGBA `ffmpeg` pipe (~45 fps aggregate on 2 CPU cores, rendering an 8:30 Full-HD film in ~4.5 minutes).

## Use as a Reusable Lemo-Opuscar Style

1. Clone this repository into your Lemo-Opuscar custom styles folder:
   ```sh
   mkdir -p ~/lemo-my-styles
   git clone https://github.com/Airpyk-98/epic-stickman.git ~/lemo-my-styles/epic-stickman
   ```
2. Add a row to `~/lemo-my-styles/README.md`:
   ```markdown
   | Epic Stickman | 史诗火柴人 | epic-stickman | stick-explainer | Cinematic 2D rim-lit stick-figure storytelling with shallow-DoF sets, head badges, and dark-navy cutaways | ~/lemo-my-styles/epic-stickman/style |
   ```
3. Ask any Lemo-Opuscar agent:
   > *"Make a film in my **epic-stickman** style about..."*

## Repository Structure
- `style/STYLE.md` — Complete 11-section Lemo-Opuscar style specification
- `style/style.json` — Custom style metadata
- `style/CHANGES.md` — Design decisions vs. `stick-explainer` technique base
- `style/DEMO.md` — Reusable engine & demo build notes
- `style/styleframe.jpg` — Approved 16:9 style frame
- `engine/` — Core reusable Canvas 2D modules (`rig.js`, `sets.js`, `hud.js`)
- `fonts/` — Self-hosted OFL fonts (`Barlow Condensed`, `Montserrat`)
- `demo/` — Complete 8:30 long-form example (*The 30-Meter Secret Inside Giza*): `timeline.js`, `engine/film.js`, `engine/giza_sets.js`, `mix.py`, `render_fast.mjs`, `build.sh`, `TREATMENT.md`, `FACTS.md`, `storyboard.jpg`, `poster.jpg`, `subtitles_en.srt`, `CREDITS`

## Quick Rebuild of the Example Film
```sh
cd demo
npm install
sh build.sh
```
