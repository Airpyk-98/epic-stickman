// Epic Stickman — Giza Pyramid Architectural Sets with Offscreen Blurred-Plate Caching for Fast 8:30 Renders
import { hash, clamp } from '/core/lib.js';
import { roundRect, PAL } from './rig.js';

// Cache blurred static background plates keyed by (key, W, H, blurPx) so Gaussian blur runs ONCE per set!
const _plateCache = new Map();

export function drawCachedBg(ctx, key, W, H, blurPx, paintStaticFn) {
  const bKey = `${key}_${W}x${H}_${blurPx.toFixed(1)}`;
  let plate = _plateCache.get(bKey);
  if (!plate) {
    plate = document.createElement('canvas');
    plate.width = W;
    plate.height = H;
    const pctx = plate.getContext('2d');
    if (blurPx <= 0.2) {
      paintStaticFn(pctx, W, H);
    } else {
      const pad = Math.ceil(blurPx * 2.2);
      const raw = document.createElement('canvas');
      raw.width = W + pad * 2;
      raw.height = H + pad * 2;
      const rctx = raw.getContext('2d');
      rctx.translate(pad, pad);
      paintStaticFn(rctx, W, H);
      pctx.save();
      pctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      pctx.drawImage(raw, -pad, -pad);
      pctx.restore();
    }
    _plateCache.set(bKey, plate);
  }
  ctx.drawImage(plate, 0, 0);
}

/**
 * SET 1A: Giza Plateau Twilight Static Plate (stars/dunes/pyramids)
 */
export function paintGizaTwilightStatic(ctx, W, H) {
  const s = H / 1080;
  const horY = H * 0.78;

  const sky = ctx.createLinearGradient(0, 0, 0, horY);
  sky.addColorStop(0, '#101628');
  sky.addColorStop(0.55, '#1D2944');
  sky.addColorStop(0.88, '#4D4756');
  sky.addColorStop(1, '#7D6756');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, W + 80, horY + 60);

  // Distant Khafre & Menkaure silhouettes
  ctx.fillStyle = '#2A2A35';
  ctx.beginPath();
  ctx.moveTo(W * 0.02, horY); ctx.lineTo(W * 0.16, horY - 220 * s); ctx.lineTo(W * 0.30, horY); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#242530';
  ctx.beginPath();
  ctx.moveTo(W * 0.72, horY); ctx.lineTo(W * 0.85, horY - 190 * s); ctx.lineTo(W * 0.99, horY); ctx.closePath();
  ctx.fill();

  const px = W * 0.50, py = horY;
  const pW = 940 * s, pH = 560 * s;

  const aura = ctx.createRadialGradient(px, py - pH * 0.45, 40 * s, px, py - pH * 0.45, 560 * s);
  aura.addColorStop(0, 'rgba(243, 214, 150, 0.22)');
  aura.addColorStop(1, 'rgba(243, 214, 150, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(px - 600 * s, 0, 1200 * s, horY + 40);

  // Left lit sandstone face
  ctx.fillStyle = '#6B5C49';
  ctx.beginPath();
  ctx.moveTo(px, py - pH); ctx.lineTo(px - pW * 0.5, py); ctx.lineTo(px + pW * 0.06, py); ctx.closePath();
  ctx.fill();

  // Right shadow face
  ctx.fillStyle = '#3E362F';
  ctx.beginPath();
  ctx.moveTo(px, py - pH); ctx.lineTo(px + pW * 0.06, py); ctx.lineTo(px + pW * 0.5, py); ctx.closePath();
  ctx.fill();

  // Masonry courses
  ctx.strokeStyle = 'rgba(24, 20, 18, 0.22)';
  ctx.lineWidth = 1.5 * s;
  for (let row = 1; row < 20; row++) {
    const f = row / 20;
    const ry = py - pH * (1 - f);
    ctx.beginPath();
    ctx.moveTo(px - pW * 0.5 * f, ry);
    ctx.lineTo(px + pW * 0.5 * f, ry);
    ctx.stroke();
  }

  // Warm rim stroke on left slope
  ctx.strokeStyle = 'rgba(243, 221, 168, 0.55)';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(px, py - pH); ctx.lineTo(px - pW * 0.5, py); ctx.stroke();

  // Desert dunes foreground
  ctx.fillStyle = '#4A3F34';
  ctx.beginPath();
  ctx.moveTo(-40, horY);
  ctx.quadraticCurveTo(W * 0.25, horY - 18 * s, W * 0.55, horY + 6 * s);
  ctx.quadraticCurveTo(W * 0.80, horY + 22 * s, W + 40, horY - 6 * s);
  ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#362E27';
  ctx.fillRect(-40, horY + 34 * s, W + 80, H - horY + 40);
}

/**
 * Dynamic overlays on Giza Twilight (twinkling stars, X-ray 30m Big Void, falling cosmic muons, or Tesla power arcs)
 */
export function drawGizaDynamicOverlays(ctx, W, H, t, { showXray = true, showMuons = true, showTesla = false } = {}) {
  const s = H / 1080;
  const horY = H * 0.78;
  const px = W * 0.50, py = horY;

  // Stars
  for (let i = 0; i < 55; i++) {
    const sx = hash(i * 17.3) * W;
    const sy = hash(i * 29.1) * horY * 0.65;
    const sr = (1.1 + hash(i * 7.7) * 1.6) * s;
    const tw = 0.4 + 0.5 * Math.sin(t * 2.4 + i);
    ctx.fillStyle = `rgba(245, 240, 224, ${tw.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }

  // X-ray internal chambers & 30m BIG VOID
  if (showXray) {
    ctx.save();
    ctx.strokeStyle = 'rgba(243, 221, 168, 0.55)';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.moveTo(px - 230 * s, py - 95 * s);
    ctx.lineTo(px - 110 * s, py - 15 * s);
    ctx.moveTo(px - 155 * s, py - 60 * s);
    ctx.lineTo(px - 35 * s, py - 180 * s);
    ctx.lineTo(px + 30 * s, py - 180 * s);
    ctx.stroke();

    const pulse = 1 + Math.sin(t * 4.2) * 0.09;
    const vx = px - 22 * s, vy = py - 275 * s;
    const vg = ctx.createRadialGradient(vx, vy, 8 * s, vx, vy, 130 * s * pulse);
    vg.addColorStop(0, 'rgba(255, 92, 76, 0.75)');
    vg.addColorStop(0.5, 'rgba(255, 160, 82, 0.25)');
    vg.addColorStop(1, 'rgba(255, 92, 76, 0)');
    ctx.fillStyle = vg;
    ctx.beginPath(); ctx.arc(vx, vy, 130 * s * pulse, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255, 102, 82, 0.88)';
    ctx.strokeStyle = '#FFE4A1';
    ctx.lineWidth = 2.5 * s;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(-0.34);
    roundRect(ctx, -64 * s, -16 * s, 128 * s, 32 * s, 8 * s);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // Cyan cosmic-ray muon streaks
  if (showMuons) {
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const ph = (t * 0.85 + hash(i * 4.3)) % 1;
      const sx = px - 360 * s + hash(i * 9.7) * 720 * s;
      const sy = -40 + ph * (horY + 60);
      const len = (55 + hash(i * 2.1) * 45) * s;
      const g = ctx.createLinearGradient(sx, sy, sx + len * 0.28, sy - len);
      g.addColorStop(0, 'rgba(110, 231, 245, 0.82)');
      g.addColorStop(1, 'rgba(110, 231, 245, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(sx + len * 0.28, sy - len); ctx.stroke();
    }
    ctx.restore();
  }

  // Comic "Tesla Power Plant" electric arcs shooting from pyramid apex!
  if (showTesla) {
    const ax = px, ay = py - 560 * s;
    ctx.save();
    const g = ctx.createRadialGradient(ax, ay, 6 * s, ax, ay, 180 * s);
    g.addColorStop(0, 'rgba(120, 235, 255, 0.9)');
    g.addColorStop(0.45, 'rgba(120, 200, 255, 0.28)');
    g.addColorStop(1, 'rgba(120, 200, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(ax, ay, 180 * s, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#9BF6FF';
    ctx.lineWidth = 3.5 * s;
    for (let b = 0; b < 5; b++) {
      const ang = -Math.PI * 0.9 + b * 0.45 + Math.sin(t * 14 + b) * 0.08;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      let cx = ax, cy = ay;
      for (let k = 1; k <= 4; k++) {
        const j = (hash(Math.floor(t * 12) * 31 + b * 7 + k) - 0.5) * 48 * s;
        cx += Math.cos(ang) * 62 * s + j * 0.5;
        cy += Math.sin(ang) * 62 * s + j * 0.5;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * SET 2: King's Chamber Static Plate (Aswan red granite + 80-tonne ceiling beam + empty sarcophagus)
 */
export function paintKingsChamberStatic(ctx, W, H) {
  const s = H / 1080;
  const floorY = H * 0.82;
  ctx.fillStyle = '#4B3934';
  ctx.fillRect(-40, -40, W + 80, H + 80);

  ctx.strokeStyle = '#332522';
  ctx.lineWidth = 4 * s;
  const rowH = 148 * s;
  for (let r = 0; r < 7; r++) {
    const y = r * rowH + 120 * s;
    ctx.beginPath(); ctx.moveTo(-40, y); ctx.lineTo(W + 40, y); ctx.stroke();
    const off = (r % 2) * 160 * s;
    for (let x = -160 * s + off; x < W + 160 * s; x += 320 * s) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke();
    }
  }

  ctx.fillStyle = '#6A4C43';
  ctx.fillRect(-40, -20, W + 80, 155 * s);
  ctx.strokeStyle = '#F3DDA8';
  ctx.lineWidth = 4 * s;
  ctx.strokeRect(W * 0.14, 18 * s, W * 0.72, 118 * s);

  ctx.fillStyle = '#2F2522';
  ctx.fillRect(-40, floorY, W + 80, H - floorY + 60);

  // Torch holders
  for (const tx of [W * 0.18, W * 0.82]) {
    const ty = H * 0.44;
    const g = ctx.createRadialGradient(tx, ty, 6 * s, tx, ty, 320 * s);
    g.addColorStop(0, 'rgba(255, 210, 128, 0.55)');
    g.addColorStop(0.4, 'rgba(255, 168, 82, 0.18)');
    g.addColorStop(1, 'rgba(255, 168, 82, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(tx - 340 * s, ty - 340 * s, 680 * s, 680 * s);
    ctx.fillStyle = '#261E1C';
    ctx.fillRect(tx - 7 * s, ty + 10 * s, 14 * s, 64 * s);
    ctx.fillStyle = '#FFBE55';
    ctx.beginPath(); ctx.ellipse(tx, ty, 12 * s, 24 * s, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Empty open granite coffer
  const cx = W * 0.50;
  ctx.fillStyle = '#3B2D2A';
  ctx.strokeStyle = '#221817';
  ctx.lineWidth = 3 * s;
  ctx.fillRect(cx - 140 * s, floorY - 125 * s, 280 * s, 125 * s);
  ctx.strokeRect(cx - 140 * s, floorY - 125 * s, 280 * s, 125 * s);
  ctx.fillStyle = '#1E1615';
  ctx.fillRect(cx - 122 * s, floorY - 125 * s, 244 * s, 18 * s);
}

/**
 * SET 3: Sunlit Desert + Sneferu's Bent Pyramid
 */
export function paintBentPyramidStatic(ctx, W, H) {
  const s = H / 1080;
  const horY = H * 0.78;
  const sky = ctx.createLinearGradient(0, 0, 0, horY);
  sky.addColorStop(0, '#6B7E8C');
  sky.addColorStop(0.6, '#A69D88');
  sky.addColorStop(1, '#CDB995');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, W + 80, horY + 60);

  const sg = ctx.createRadialGradient(W * 0.16, H * 0.18, 12 * s, W * 0.16, H * 0.18, 220 * s);
  sg.addColorStop(0, 'rgba(255, 244, 206, 0.9)');
  sg.addColorStop(0.3, 'rgba(255, 232, 175, 0.35)');
  sg.addColorStop(1, 'rgba(255, 232, 175, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W * 0.45, H * 0.45);

  const px = W * 0.62, py = horY;
  const baseHalf = 360 * s, bendHalf = 195 * s, bendY = py - 245 * s, tipY = py - 425 * s;
  ctx.fillStyle = '#B89B6F';
  ctx.beginPath();
  ctx.moveTo(px - baseHalf, py); ctx.lineTo(px - bendHalf, bendY); ctx.lineTo(px, tipY);
  ctx.lineTo(px + 20 * s, bendY); ctx.lineTo(px + 42 * s, py); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8C7452';
  ctx.beginPath();
  ctx.moveTo(px + 42 * s, py); ctx.lineTo(px + 20 * s, bendY); ctx.lineTo(px, tipY);
  ctx.lineTo(px + bendHalf, bendY); ctx.lineTo(px + baseHalf, py); ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#9E8560'; ctx.fillRect(-40, horY, W + 80, H - horY + 60);
  ctx.fillStyle = '#856E4D'; ctx.fillRect(-40, horY + 42 * s, W + 80, H - horY + 40);
}

/**
 * SET 4: Heit el-Ghurab Ancient Workers' Tavern
 */
export function paintWorkersTavernStatic(ctx, W, H) {
  const s = H / 1080;
  const floorY = H * 0.80;
  const wg = ctx.createLinearGradient(0, 0, 0, floorY);
  wg.addColorStop(0, '#6B5642'); wg.addColorStop(0.55, '#876D52'); wg.addColorStop(1, '#6E5843');
  ctx.fillStyle = wg; ctx.fillRect(-40, -40, W + 80, floorY + 60);
  ctx.fillStyle = '#3E3126'; ctx.fillRect(-40, floorY, W + 80, H - floorY + 60);

  const ax = W * 0.14, ay = H * 0.24, aw = 220 * s;
  ctx.fillStyle = '#2B3144';
  ctx.beginPath();
  ctx.arc(ax + aw * 0.5, ay + aw * 0.5, aw * 0.5, Math.PI, 0);
  ctx.lineTo(ax + aw, floorY); ctx.lineTo(ax, floorY); ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const jx = W * 0.74 + i * 74 * s, jy = floorY - 68 * s;
    ctx.fillStyle = '#9C5B3C';
    ctx.beginPath(); ctx.ellipse(jx, jy, 28 * s, 56 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7A4329'; ctx.fillRect(jx - 13 * s, jy - 68 * s, 26 * s, 18 * s);
  }

  ctx.save();
  ctx.fillStyle = 'rgba(138, 42, 32, 0.78)';
  ctx.font = `800 ${Math.round(54 * s)}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('"THE DRUNKARDS OF MENKAURE"', W * 0.53, H * 0.27);
  ctx.font = `700 ${Math.round(22 * s)}px Montserrat, sans-serif`;
  ctx.fillStyle = 'rgba(243, 221, 168, 0.75)';
  ctx.fillText('ACTUAL GANG GRAFFITI · HEIT EL-GHURAB · 2550 BCE', W * 0.53, H * 0.325);
  ctx.restore();

  for (const lx of [W * 0.34, W * 0.72]) {
    const ly = H * 0.11;
    const lg = ctx.createRadialGradient(lx, ly + 22 * s, 8 * s, lx, ly + 40 * s, 310 * s);
    lg.addColorStop(0, 'rgba(255, 224, 150, 0.52)'); lg.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = lg; ctx.fillRect(lx - 320 * s, 0, 640 * s, 420 * s);
    ctx.strokeStyle = '#2B221D'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(lx, -20); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#FFDF99'; ctx.beginPath(); ctx.arc(lx, ly + 18 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
  }
}

/**
 * SET 5: Golden-Hour Nile Canal & Tura Limestone Barge
 */
export function paintNileCanalStatic(ctx, W, H) {
  const s = H / 1080;
  const waterY = H * 0.58;
  const sky = ctx.createLinearGradient(0, 0, 0, waterY);
  sky.addColorStop(0, '#596A7D'); sky.addColorStop(0.55, '#B5966D'); sky.addColorStop(1, '#DEC08A');
  ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, waterY + 40);

  // Unfinished Great Pyramid on horizon
  ctx.fillStyle = '#8F7A5B';
  ctx.beginPath();
  ctx.moveTo(W * 0.62, waterY); ctx.lineTo(W * 0.72, waterY - 220 * s);
  ctx.lineTo(W * 0.80, waterY - 220 * s); ctx.lineTo(W * 0.90, waterY); ctx.closePath();
  ctx.fill();

  const wg = ctx.createLinearGradient(0, waterY, 0, H);
  wg.addColorStop(0, '#4F6673'); wg.addColorStop(1, '#2D3E48');
  ctx.fillStyle = wg; ctx.fillRect(-40, waterY, W + 80, H - waterY + 60);

  const bx = W * 0.58, by = waterY + 95 * s;
  ctx.fillStyle = '#6B4930';
  ctx.beginPath();
  ctx.moveTo(bx - 260 * s, by - 20 * s); ctx.lineTo(bx + 260 * s, by - 20 * s);
  ctx.lineTo(bx + 210 * s, by + 55 * s); ctx.lineTo(bx - 210 * s, by + 55 * s); ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#EAE4D5'; ctx.strokeStyle = '#C9C0AC'; ctx.lineWidth = 3 * s;
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(bx - 165 * s + i * 112 * s, by - 110 * s, 102 * s, 90 * s);
    ctx.strokeRect(bx - 165 * s + i * 112 * s, by - 110 * s, 102 * s, 90 * s);
  }
}

/**
 * SET 6: Researcher's Late-Night Study / Whiteboard Room (warm Epic Stickman interior!)
 */
export function paintStudyRoomStatic(ctx, W, H) {
  const s = H / 1080;
  const floorY = H * 0.80;
  const wg = ctx.createLinearGradient(0, 0, 0, floorY);
  wg.addColorStop(0, '#6E6655'); wg.addColorStop(0.55, '#857B66'); wg.addColorStop(1, '#706755');
  ctx.fillStyle = wg; ctx.fillRect(-40, -40, W + 80, floorY + 60);
  ctx.fillStyle = '#40342A'; ctx.fillRect(-40, floorY, W + 80, H - floorY + 60);

  // Night window left
  const wx = W * 0.08, wy = H * 0.16, ww = 340 * s, wh = 340 * s;
  ctx.fillStyle = '#252E42'; ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#ACA290'; ctx.lineWidth = 10 * s; ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();

  // Conspiracy Red-String Whiteboard right!
  const bx = W * 0.42, by = H * 0.14, bw = 820 * s, bh = 420 * s;
  ctx.fillStyle = '#3B3027'; ctx.fillRect(bx - 10 * s, by - 10 * s, bw + 20 * s, bh + 20 * s);
  ctx.fillStyle = '#E6E1D3'; ctx.fillRect(bx, by, bw, bh);
  // Pinned cards + chaotic red yarn lines
  const nodes = [[0.18, 0.28], [0.50, 0.22], [0.80, 0.30], [0.28, 0.72], [0.68, 0.70]];
  ctx.strokeStyle = '#C93A32'; ctx.lineWidth = 3.5 * s;
  for (let i = 0; i < nodes.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + nodes[i][0] * bw, by + nodes[i][1] * bh);
    ctx.lineTo(bx + nodes[i + 1][0] * bw, by + nodes[i + 1][1] * bh);
    ctx.stroke();
  }
  for (const [nx, ny] of nodes) {
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(bx + nx * bw - 48 * s, by + ny * bh - 34 * s, 96 * s, 68 * s);
    ctx.fillStyle = '#D93B32';
    ctx.beginPath(); ctx.arc(bx + nx * bw, by + ny * bh - 26 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  }

  // Warm floor lamp right
  const lx = W * 0.90, ly = H * 0.28;
  const lg = ctx.createRadialGradient(lx, ly, 8 * s, lx, ly, 310 * s);
  lg.addColorStop(0, 'rgba(255, 228, 160, 0.52)'); lg.addColorStop(1, 'rgba(255, 228, 160, 0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 320 * s, 0, 640 * s, 580 * s);
  ctx.fillStyle = '#2B2A2E'; ctx.fillRect(lx - 5 * s, ly + 30 * s, 10 * s, floorY - ly - 30 * s);
  ctx.fillStyle = '#F2E4C4';
  ctx.beginPath(); ctx.moveTo(lx - 32 * s, ly - 24 * s); ctx.lineTo(lx + 32 * s, ly - 24 * s);
  ctx.lineTo(lx + 46 * s, ly + 32 * s); ctx.lineTo(lx - 46 * s, ly + 32 * s); ctx.closePath();
  ctx.fill();
}

/**
 * POV 5-Fingered Silhouette Hand holding 2023 ScanPyramids Endoscope Monitor!
 */
export function drawPovEndoscopeHand(ctx, { x, y, scale = 1, rimColor = PAL.rimWarm, t = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const mw = 390, mh = 270;
  const mx = -mw / 2, my = -mh / 2;

  const glow = ctx.createRadialGradient(0, 0, 40, 0, 0, 320);
  glow.addColorStop(0, 'rgba(130, 225, 200, 0.25)');
  glow.addColorStop(1, 'rgba(130, 225, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-340, -340, 680, 680);

  for (const side of [-1, 1]) {
    const drawGrip = (col, ox) => {
      ctx.fillStyle = col;
      roundRect(ctx, side * (mw * 0.45) - 36 + ox, 40, 72, 260, 24); ctx.fill();
      roundRect(ctx, side * (mw * 0.49) - 24 + ox, -24, 48, 72, 20); ctx.fill();
    };
    drawGrip(rimColor, -6);
    drawGrip(PAL.body, 0);
  }

  ctx.fillStyle = '#181C24'; ctx.strokeStyle = rimColor; ctx.lineWidth = 3;
  roundRect(ctx, mx - 12, my - 12, mw + 24, mh + 24, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0D1216'; roundRect(ctx, mx, my, mw, mh, 14); ctx.fill();

  const cx = 0, cy = 4, R = 104;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#52493D'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Subtle endoscope camera sway
  const sx = Math.sin(t * 1.9) * 4, sy = Math.cos(t * 1.4) * 3;
  ctx.fillStyle = '#1E1A16';
  ctx.beginPath();
  ctx.moveTo(cx - 42 + sx, cy - 22 + sy);
  ctx.lineTo(cx + sx, cy - 58 + sy);
  ctx.lineTo(cx + 42 + sx, cy - 22 + sy);
  ctx.lineTo(cx + 42 + sx, cy + 56 + sy);
  ctx.lineTo(cx - 42 + sx, cy + 56 + sy);
  ctx.closePath(); ctx.fill();

  ctx.strokeStyle = '#9C8D76'; ctx.lineWidth = 4;
  for (let k = 0; k < 4; k++) {
    const f = 0.45 + k * 0.24;
    ctx.beginPath();
    ctx.moveTo(cx - 95 * f + sx * 0.4, cy - 10 * f + sy * 0.4);
    ctx.lineTo(cx + sx * 0.4, cy - 92 * f + sy * 0.4);
    ctx.lineTo(cx + 95 * f + sx * 0.4, cy - 10 * f + sy * 0.4);
    ctx.stroke();
  }
  const fl = ctx.createRadialGradient(cx + sx, cy + 6 + sy, 8, cx, cy + 6, R);
  fl.addColorStop(0, 'rgba(255, 244, 210, 0.36)');
  fl.addColorStop(0.65, 'rgba(200, 215, 195, 0.08)');
  fl.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
  ctx.fillStyle = fl; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();

  ctx.strokeStyle = 'rgba(132, 232, 190, 0.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

  const blinkRec = Math.sin(t * 5) > 0;
  ctx.fillStyle = '#84E8BE'; ctx.font = '700 12px Montserrat, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(blinkRec ? 'REC ● 5MM ENDOSCOPE' : 'REC ○ 5MM ENDOSCOPE', mx + 14, my + 22);
  ctx.textAlign = 'right'; ctx.fillStyle = '#F3DDA8';
  ctx.fillText('SP-NFC · 9M CORRIDOR', mx + mw - 14, my + 22);
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('MARCH 2023 · UNTOUCHED 4,500 YRS', 0, my + mh - 14);
  ctx.restore();
}
