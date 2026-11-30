// Native Skia C++ (@napi-rs/canvas) zero-copy raw RGBA -> ffmpeg parallel renderer
// Runs the exact same engine/film.js, engine/rig.js, engine/giza_sets.js, engine/hud.js, and timeline.js!
import fs from 'fs';
import path from 'path';
import { spawn, execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { register } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LIB = process.env.LIB || '/home/antigravity/lemo-opuscar';

// Map browser absolute '/core/lib.js' imports cleanly to local $LIB/core/lib.js
const loaderCode = `
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('/core/')) {
    return nextResolve('file://${LIB}' + specifier, context);
  }
  return nextResolve(specifier, context);
}
`;
register('data:text/javascript,' + encodeURIComponent(loaderCode), import.meta.url);

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(opt('--out', path.join(HERE, 'out', 'video.mp4')));
const FPS = +opt('--fps', 24);
const WK = +opt('--workers', 2);
const W = +opt('--w', 1920);
const H = +opt('--h', 1080);
const WORKER_IDX = opt('--worker-idx', null);
const FRAME_A = +opt('--a', 0);
const FRAME_B = +opt('--b', 0);

if (WORKER_IDX !== null) {
  // Child worker process: render frames [FRAME_A, FRAME_B) directly into ffmpeg via Skia raw RGBA buffer!
  const { createCanvas, GlobalFonts } = await import('@napi-rs/canvas');
  GlobalFonts.registerFromPath(path.join(HERE, 'fonts/BarlowCondensed-Bold.ttf'), 'Barlow Condensed');
  GlobalFonts.registerFromPath(path.join(HERE, 'fonts/BarlowCondensed-ExtraBold.ttf'), 'Barlow Condensed');
  GlobalFonts.registerFromPath(path.join(HERE, 'fonts/Montserrat-Variable.ttf'), 'Montserrat');

  globalThis.document = { createElement: () => createCanvas(W, H) };
  const { renderFrame } = await import(pathToFileURL(path.join(HERE, 'engine/film.js')).href);

  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '14', '-pix_fmt', 'yuv420p',
    out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const ffDone = new Promise((res, rej) => {
    ff.on('error', rej);
    ff.on('close', c => c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`)));
  });

  const t0 = Date.now();
  const total = FRAME_B - FRAME_A;
  for (let f = FRAME_A; f < FRAME_B; f++) {
    renderFrame(ctx, W, H, f / FPS);
    const buf = canvas.data();
    if (!ff.stdin.write(buf)) {
      await new Promise(r => ff.stdin.once('drain', r));
    }
    const done = f - FRAME_A + 1;
    if (done % 600 === 0 || done === total) {
      const el = (Date.now() - t0) / 1000;
      console.log(`w${WORKER_IDX} ${done}/${total}  ${el.toFixed(1)}s  (${(done / el).toFixed(1)} fps)`);
    }
  }
  ff.stdin.end();
  await ffDone;
  process.exit(0);
}

// Parent orchestrator: spawn WK parallel Node+Skia child workers, then concat losslessly!
const { DUR } = await import(pathToFileURL(path.join(HERE, 'timeline.js')).href);
const MAX_FRAMES = +opt('--max-frames', 0);
const FULL_TOTAL = Math.round(DUR * FPS);
const START_F = +opt('--start-frame', 0);
const END_F = MAX_FRAMES > 0 ? Math.min(FULL_TOTAL, START_F + MAX_FRAMES) : +opt('--end-frame', FULL_TOTAL);
const TOTAL = Math.max(0, END_F - START_F);
const per = Math.ceil(TOTAL / WK);
fs.mkdirSync(path.dirname(out), { recursive: true });
const segDir = fs.mkdtempSync(path.join(path.dirname(out), '.skia_segs-'));
const t0 = Date.now();
console.log(`Skia render: frames [${START_F}..${END_F}) = ${TOTAL} frames (${(TOTAL / FPS).toFixed(1)}s @ ${FPS}fps) ${W}x${H}, ${WK} workers`);

const segFiles = [];
await Promise.all([...Array(WK)].map((_, w) => new Promise((res, rej) => {
  const a = START_F + w * per, b = Math.min(END_F, a + per);
  if (a >= b) { res(); return; }
  const seg = path.join(segDir, `seg_${w}.mp4`);
  segFiles[w] = seg;
  const child = spawn(process.execPath, [
    fileURLToPath(import.meta.url),
    '--worker-idx', String(w), '--a', String(a), '--b', String(b),
    '--fps', String(FPS), '--w', String(W), '--h', String(H), '--out', seg,
  ], { stdio: 'inherit', env: process.env });
  child.on('error', rej);
  child.on('close', c => c === 0 ? res() : rej(new Error(`worker ${w} exit ${c}`)));
})));

const listFile = path.join(segDir, 'segs.txt');
fs.writeFileSync(listFile, segFiles.filter(Boolean).map(s => `file '${path.basename(s)}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'segs.txt', '-c', 'copy', out], { cwd: segDir, stdio: 'inherit' });
fs.rmSync(segDir, { recursive: true, force: true });
const dt = (Date.now() - t0) / 1000;
console.log(`DONE ${out} — ${TOTAL} frames in ${dt.toFixed(1)}s (${(TOTAL / dt).toFixed(1)} fps aggregate)`);
