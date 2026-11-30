#!/bin/sh
set -e
LIB=/home/antigravity/lemo-opuscar
export LIB
export PATH="$HOME/.local/bin:$PATH"
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"

# 1. Export timeline events + subtitle SRT
mkdir -p "$HERE/out"
node core/render/events.mjs "$HERE"
node --input-type=module -e "import { buildSubtitles } from '$HERE/timeline.js'; import fs from 'fs'; fs.writeFileSync('$HERE/out/cues.json', JSON.stringify(buildSubtitles(), null, 2));"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"

# 2. Synthesize English voice-over (Kokoro TTS) and mix with subtle tactile foley (no background music)
"$LIB/.venv/bin/python" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice/wavs"
"$LIB/.venv/bin/python" "$HERE/mix.py"

# 3. Render full 1920x1080 video (24 fps, fast deterministic RGBA pipe)
FPS=${FPS:-24}
WORKERS=${WORKERS:-2}
node "$HERE/render_fast.mjs" --dir "$HERE" --fps "$FPS" --workers "$WORKERS" --out "$HERE/out/video.mp4"

# 4. Master & mux to -14 LUFS (grain=0 for clean flat-vector style)
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/giza-conspiracy.mp4" "$FPS" 0

# 5. Render poster still from hero hook
node core/render/still.mjs "$HERE" 2.5 --out "$HERE/out" --prefix poster_
cp "$HERE/out/poster_2.5.jpg" "$HERE/poster.jpg"
echo "Done: $HERE/giza-conspiracy.mp4"
