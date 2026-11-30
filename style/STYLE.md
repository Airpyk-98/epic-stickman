# Epic Stickman — Style Prompt

Made from a blank page; techniques from Stick-figure Explainer (stick-explainer) in Lemo-Opuscar.

> Cinematic 2D flat-vector stick-figure storytelling for "What If" narratives and scenario explainers: pure black circular-headed characters carved out by a warm directional rim light, vivid flat-shaded outfits, stark white minimalist facial acting, multi-plane architectural sets with shallow 2D depth-of-field, diegetic floating status badges, and crisp dark-navy conceptual cutaways.
> References (grammar only): modern 2D cinematic stick-figure "What If" storytellers (rim-lit black silhouettes, shallow-DoF flat interiors, expressive white line faces, diegetic above-head counters, dark conceptual cutaways). Borrow the visual and cinematic grammar only; never copy any creator's characters, cast, scripts, logos, or music.

## 1. Essence, and what it is not

- **Black silhouettes carved by warm rim light.** Characters are pure near-black circular heads and thin uniform rounded stick limbs wearing clean, flat-shaded everyday clothing, separated from muted atmospheric sets by a crisp directional warm-cream rim highlight on the key-light side.
- **Minimalist white acting.** All emotion lives in stark `#FFFFFF` rounded strokes (brows, eyes, lids, mouths) plus subtle head tilts and shoulder posture—no noses, no ears, no cluttered facial shading.
- **Cinematic 2D staging.** Real architectural environments rendered in flat vector planes with practical lamp/candle glows and shot-driven Gaussian background blur (`0 px` in wides, `4–6 px` in mediums, `12–16 px` in close-ups).
- **Diegetic UI meets dark-navy cutaways.** Above-head floating status badges, corner timestamp tags, and thought pills live directly in the story world; abstract insights hard-cut to flat deep-navy (`#1A2438`) conceptual diagrams with thin white line art and bold kinetic type.
- **Responsive framing.** Built for `1920×1080` (16:9) at 30 fps by default, with responsive world-to-screen framing and safe HUD margins for `1080×1920` (9:16 vertical Shorts/Reels via `--size 1080x1920`).

Not Stick-figure Explainer (not paper-white diagram stick figures with no faces or backgrounds), not Sci-Fi Sitcom Toon (no boiling hand-drawn outlines or grotesque creatures), not 80s Cel Anime (no painted airbrushed cels or CRT/VHS playback pass), not Whiteboard Explainer (no hand drawing on a board).

## 2. Materials & rendering

- **Multi-plane Canvas 2D compositor (30 fps)**:
  1. **Background layer (`bgCanvas`)**: Pre-composed flat-vector architectural sets (walls, moldings, windows with exterior sky/city blocks, shelves, counters, menu boards, street facades, hedges, parked cars) painted cleanly and composited with shot-driven `ctx.filter = 'blur(Npx)'` (`0 px` wide, `4–6 px` medium, `10–16 px` close-up).
  2. **Atmosphere & practical light layer**: Soft radial lamp/candle glows (`screen`/`lighter` composite), illuminated display cases, diagonal volumetric streetlight cones at night, rising curved translucent steam wisps, and diagonal rain streaks.
  3. **Character & prop layer**: Deterministic world-space rig with clean rounded-cap black limbs (`#0D0E12`), circular black head with subtle off-center dark-charcoal radial gradient (`#0D0E12` → `#24272E`), and flat-shaded wardrobe polygons with darker 2 px inner seam/fold strokes.
  4. **Directional rim light**: Offset silhouette pass shifted `(-lx, -ly) * rimWidth` along the scene's key-light direction, filled with warm cream (`#F3DDA8` indoors / `#EDE4C8` overcast daylight)—`5–8 px` on close-ups, `2.5–4 px` on mediums/wides. Never wrap a uniform white outline all the way around; the rim must read as directional light.
  5. **Foreground framing layer**: Sharp tabletop props (mugs, plates, candles), OTS dark shoulder silhouette, or dark streetlamp pole in front of the camera for depth separation.
  6. **HUD & Cutaway layer**: Screen-space crisp badges, corner time stamps, thought pills, captions, and full-screen dark-navy (`#1A2438`) vector diagram cutaways.
- **Hands**: Stubby rounded black mitts in wide/medium shots; dedicated 5-fingered black silhouetted hands with rim highlight only in POV insert close-ups (holding a phone, cup, ring, or ticket).
- **Floating status badge**: Centered directly above each head (`headTop - 0.55 * headR`), dark `#14161A` rounded pill or circle with a crisp `1.5 px` pale border (`rgba(243,221,168,0.65)`) and bold `#FFFFFF` numeral/icon.
- **Grain**: Subtle film grain added only at mux time (`mux.sh`), never drawn per pixel in Canvas.

## 3. Colour logic

- **Muted earthy grounds**: Architectural walls, floors, and streets stay desaturated so characters and practical lights pop—olive-taupe (`#8B7E66`), warm sand wall (`#9B8F78`), walnut wood (`#5A4535`), dark café floor (`#45382E`), forest hedge (`#344E36`), dusk/night slate (`#252A34`, `#1B202B`), overcast sidewalk gray (`#6C6D68`).
- **One vivid outfit hue per lead**: Protagonist wears one consistent mid-saturated color across the whole film (e.g., royal blue `#2E6FD8` or teal `#2A9D8F`); secondary leads take contrasting warm hues (amber-ochre `#DC852C`, crimson `#C93B3B`, mint `#4DB896`). Crowd extras use dark charcoal silhouettes (`#1E222A`) or muted tones.
- **Warm practical accent**: Practical lamps, candles, window lights, and rim highlights share a warm cream-gold family (`#F3DDA8`, `#FFE4A1`, `#FFB84D`).
- **Concept cutaway ground**: Deep slate-navy (`#1A2438` → `#111827` subtle radial vignette) with crisp `#FFFFFF` thin line art (`2.5 px`), soft cyan/gold radial icon glow (`#6EE7E7` / `#F7B955`), and bold `#FFFFFF` / `#F5C451` kinetic headlines.
- Never place a dark silhouette directly on an unlit black backdrop without rim light or a lighter wall/window plane behind it.

## 4. Type & subtitles

- **Typefaces (OFL, self-hosted in `fonts/`)**:
  - Display & kinetic cutaways: **Barlow Condensed ExtraBold / Bold** (uppercase, tight tracking `-1` to `0`, `96–170 px` at 1080p).
  - UI, badges, timestamps, thought pills, captions: **Montserrat Bold / SemiBold** (tabular numerals for floating counters, clean uppercase `+2` tracking for `20–24 px` corner location/time stamps like `8:15 P.M. · CORNER CAFÉ`).
  - For Chinese films: subset **Noto Sans SC Bold** (`≥ 34 px`).
- **Diegetic UI styling**:
  - Corner timestamp: Top-left safe margin (`x = 56`, `y = 48` in 16:9; `x = 64`, `y = 180` in 9:16), uppercase bold white with subtle drop shadow.
  - Thought pills: Dark charcoal rounded capsules (`#14161A` at 92% opacity, thin pale border) staggered vertically beside the character's head, popping in with back-ease.
- **Subtitles**: Bottom-center, crisp white `Montserrat Bold` (`44–48 px` at 1080p, `52 px` in 9:16) on a subtle dark translucent pill or clean dark stroke, sitting inside `y ≤ 0.88 H` (16:9) or `y ≤ 0.78 H` (9:16 safe zone above platform UI). Hold `≥ max(1.8 s, speech + 0.6 s)`.

## 5. Motion quality

- **30 fps on ones** for camera push/pull, parallax, rain, coffee steam, lamp flicker, and light cones so camera moves never judder.
- **Snappy pose-to-pose character acting**: Characters hold readable silhouettes and snap cleanly between emotional beats (`0.18–0.30 s` ease-out or damped spring overshoot on head tilt, shoulders, arms, and brow/mouth morphs). Continuous subtle idle breathing (`±1.5%` torso rise) and natural blinks (`0.12 s` closed) keep held poses alive.
- **Anticipation & reaction**: Small dip or lean-back before a surprise jump; eyes widen or brows flip 2–3 frames ahead of torso recoil.
- **Badge & UI pops**: Floating badges scale in (`0 → 1.12 → 1.0`, back-ease ~`0.25 s`) and pulse/flash briefly when a number changes.
- **Walk cycles**: Planted-foot 2-bone IK stride with slight vertical hip bob and arm swing—never slide standing feet.

## 6. Camera grammar

| Move | What it expresses | Can serve |
|---|---|---|
| Locked wide establishing | Space, crowd density, visual rules | Opening set; street commute; café geography |
| Medium two-shot (mild blur) | Relationship dynamics & dialogue | Conversation across a table; walking side by side |
| OTS / profile close-up (heavy blur) | Intimacy, suspicion, emotional tension | Listening to a confession; reading someone's badge |
| Dramatic push-in ECU | Shock, smugness, sudden realization | Seeing an impossible number; internal punchline |
| POV 5-fingered hand insert | Grounded physical detail | Checking a phone; holding coffee; showing a ring |
| Vertical split-screen | Contrast or parallel moments | Before/after; two characters reacting at once |
| Hard cut to dark-navy cutaway | Stepping out of the room into the concept | Explaining the rule; thematic turn; closing question |

In **9:16 vertical mode (`1080×1920`)**, reframe two-shots tighter (vertical stack or quick cut between single-character medium close-ups), center the hero subject between `y = 0.25 H` and `0.72 H`, and raise badges/timestamps out of top/bottom social-UI safe zones.

Transitions: crisp hard cuts on narrative/audio beats and match-framing across time jumps; reserve dissolves only for dream/memory transitions.

## 7. Sound palette

- **Score**: Minimalist indie-suspense & wry storytelling—muted plucked/marimba ostinato (`96–112 BPM`), warm Rhodes/electric piano chords (minor7 / add9 voicings), soft rounded sub-bass (with 2nd harmonic warmth), and sparse brushed snare/rim clicks. Shift to a warm open chord pad on emotional resolution.
- **Silence as punctuation**: Hard-cut music completely (including reverb tails) for `0.6–1.2 s` before a shocking number reveal or deadpan comedic beat, leaving only room tone or rain.
- **Foley**: Crisp pitched pop/blip for floating badge appearances and number ticks (higher pitch for rises, muted low tick for drops), soft footsteps on pavement/wood, gentle café murmur or rain bed, ceramic mug clink, smartphone buzz/tap, cloth rustle.
- **Voice (when narrated)**: Conversational, wry second-person narrator ("You look above their head..."), compressed and sitting ~10 dB RMS above ducked music; master at `-14 LUFS`, true peak `≤ -1 dBTP`.

## 8. Native moves

- **Diegetic Floating Status Badge.** A crisp dark pill hovering above every character's head displaying a hidden metric (numbers, percentages, timers, icons) that ticks, flashes, or flips colour on emotional cues. *Fits content like:* "What If" thought experiments; social/behavioral explainers; hidden-cost stories.
- **2D Rack-Focus Reaction.** Mid-conversation cut or push-in where the flat architectural set blurs heavily (`12–16 px`), directional warm rim light tightens on the character's head, and minimalist white brows/eyes carry the beat in silence. *Fits content like:* plot twists; awkward realizations; punchlines.
- **Dark-Navy Concept Cutaway.** Instant hard cut from a warm interior to a flat `#1A2438` navy void featuring a thin white line-art diagram, a single soft-glowing icon, and bold condensed kinetic text. *Fits content like:* explaining an invisible rule; moral turns; closing rhetorical questions.
- **POV Silhouette Hand Insert.** A sharp 5-fingered rim-lit black hand enters from the bottom edge holding a key prop (smartphone, coffee cup, ticket, ring) over a heavily blurred room backdrop. *Fits content like:* text-message reveals; clues; personal decisions.

## 9. Pitfalls of the medium

- **Uniform white outline instead of directional rim light.** Outlining the whole character evenly looks like a sticker. Always offset the warm rim highlight consistently toward the scene's key light source.
- **Black head vanishing on dark backgrounds.** Place a lighter wall, window glow, lamp halo, or strong rim highlight behind every character's head—especially in night scenes.
- **Flat depth (no DoF separation).** Leaving detailed backgrounds razor-sharp behind close-ups creates visual clutter. Blur the background buffer proportionally to camera zoom/focal distance.
- **Over-detailed faces.** Adding pupils everywhere, noses, or shading breaks the instant readability of stark white minimalist strokes. Keep facial features bold and high-contrast.
- **Badge collision in tight shots or 9:16.** Ensure floating badges clamp safely below top timestamps/edges and scale cleanly with camera zoom.
- **Muted sets turning muddy.** Keep clear value separation between background wall, mid-ground furniture, dark floor, and foreground actors.

## 10. Engine

- `engine/rig.js` — rim-lit stickman skeleton, flat-shaded wardrobe presets, parametric white face rig, 5-fingered POV hand drawer, and floating status badge renderer.
- `engine/sets.js` & `demo/engine/giza_sets.js` — reusable multi-plane 2D architectural sets with offscreen Gaussian DoF plate caching (`drawCachedBg`), practical lamp/candle halos, volumetric night cones, steam, rain, and dark-navy cutaways.
- `engine/hud.js` — responsive 16:9 / 9:16 layout metrics, corner timestamps, thought pills, and 2-line balanced auto-wrapping captions.
- `demo/engine/film.js` + `demo/render_fast.mjs` — shared deterministic `renderFrame(ctx, W, H, t)` module rendered identically in browser preview (`index.html`) or natively via `@napi-rs/canvas` Skia pipe (~45 fps on 2 CPU cores for long-form builds).
- Technique base: `$LIB/styles/stick-explainer/`, borrowing facial rigs from `$LIB/styles/scifi-toon/` and directional rim/lighting architecture from `$LIB/styles/cel-anime-80s/`.

## 11. Variation space

Each film invents its own premise, cast, wardrobe colors, floating badge mechanic (or none), architectural sets, time-of-day lighting, pacing, and narrative structure. Keep the rim-lit black stick silhouette, minimalist white facial acting, flat-vector shallow-DoF environments, and dark-navy conceptual cutaways.

- **Three structures**: a *day-in-the-life escalation* (ordinary morning → bizarre pattern → emotional twist); a *social experiment countdown* (metric starts high and drains across three encounters); a *parallel split-life* (two characters experiencing opposite sides of the same rule).
- **Three openings**: cold open on an absurd floating badge in a quiet everyday room; POV hand insert checking a glowing phone before looking up; dark-navy kinetic question card cutting straight into a rainy street.
- **Three endings**: quiet walk-away under volumetric streetlamps as the badge stops mattering; symmetrical golden-ring dark-navy rhetorical question card; comedic callback button returning to the opening stranger.
