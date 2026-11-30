// Epic Stickman — Multi-Plane Flat-Vector Architectural Sets, 2D Gaussian DoF Blur, Practical Glows & Cutaways
import { hash, clamp } from '/core/lib.js';
import { roundRect } from './rig.js';

let _bgCanvas = null;
function getBgCanvas(w, h) {
  if (!_bgCanvas) _bgCanvas = document.createElement('canvas');
  if (_bgCanvas.width !== w || _bgCanvas.height !== h) {
    _bgCanvas.width = w;
    _bgCanvas.height = h;
  }
  return _bgCanvas;
}

/**
 * Draw a background set into an offscreen buffer and composite with optional Gaussian DoF blur.
 */
export function drawBlurredBg(ctx, W, H, blurPx, drawFn) {
  if (blurPx <= 0.2) {
    drawFn(ctx, W, H);
    return;
  }
  // Pad slightly so blur doesn't darken edges
  const pad = Math.ceil(blurPx * 2.2);
  const bw = W + pad * 2;
  const bh = H + pad * 2;
  const off = getBgCanvas(bw, bh);
  const octx = off.getContext('2d');
  octx.save();
  octx.clearRect(0, 0, bw, bh);
  octx.translate(pad, pad);
  drawFn(octx, W, H);
  octx.restore();

  ctx.save();
  ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  ctx.drawImage(off, -pad, -pad);
  ctx.restore();
}

/**
 * SET 1: Warm Evening Corner Café (olive-taupe walls, dusk city window, walnut counter, glowing pastry case, chalkboard, pendant lamps)
 */
export function paintCafeBackground(ctx, W, H, t = 0) {
  const s = H / 1080;
  const wallH = H * 0.77;

  // Back wall (warm olive-taupe gradient)
  const wg = ctx.createLinearGradient(0, 0, 0, wallH);
  wg.addColorStop(0, '#786D57');
  wg.addColorStop(0.55, '#8F826A');
  wg.addColorStop(1, '#7A6E58');
  ctx.fillStyle = wg;
  ctx.fillRect(-80, -80, W + 160, wallH + 100);

  // Subtle side shadow column on far left
  ctx.fillStyle = '#5D5444';
  ctx.fillRect(-80, -80, 120 * s, wallH + 100);

  // Floor (deep walnut brown)
  const fg = ctx.createLinearGradient(0, wallH, 0, H);
  fg.addColorStop(0, '#4B3C30');
  fg.addColorStop(1, '#362A21');
  ctx.fillStyle = fg;
  ctx.fillRect(-80, wallH, W + 160, H - wallH + 100);

  // Baseboard molding
  ctx.fillStyle = '#5F4E3E';
  ctx.fillRect(-80, wallH - 18 * s, W + 160, 20 * s);

  // LEFT WINDOW — Evening rainy city skyline
  const winX = W * 0.10;
  const winY = H * 0.16;
  const winW = Math.min(W * 0.30, 500 * s);
  const winH = H * 0.36;

  // Window exterior night sky
  const sky = ctx.createLinearGradient(0, winY, 0, winY + winH);
  sky.addColorStop(0, '#283044');
  sky.addColorStop(1, '#4C566E');
  ctx.fillStyle = sky;
  ctx.fillRect(winX, winY, winW, winH);

  // Distant city silhouette buildings + warm lit windows
  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();

  const bldgs = [
    { x: 0.04, w: 0.28, h: 0.68, col: '#31394D' },
    { x: 0.30, w: 0.24, h: 0.52, col: '#252C3C' },
    { x: 0.50, w: 0.32, h: 0.78, col: '#2D3446' },
    { x: 0.78, w: 0.24, h: 0.60, col: '#222838' },
  ];
  for (const b of bldgs) {
    const bx = winX + b.x * winW;
    const bw = b.w * winW;
    const bh = b.h * winH;
    const by = winY + winH - bh;
    ctx.fillStyle = b.col;
    ctx.fillRect(bx, by, bw, bh);
    // Warm lit office/apartment windows
    const cols = 3, rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (hash(b.x * 100 + r * 7 + c * 13) > 0.45) {
          ctx.fillStyle = hash(r * 19 + c) > 0.3 ? 'rgba(255, 224, 150, 0.78)' : 'rgba(180, 210, 240, 0.5)';
          ctx.fillRect(bx + 12 * s + c * (bw / cols - 4 * s), by + 18 * s + r * 36 * s, 14 * s, 20 * s);
        }
      }
    }
  }
  // Subtle rain streaks outside glass
  ctx.strokeStyle = 'rgba(210, 226, 245, 0.25)';
  ctx.lineWidth = 1.6 * s;
  for (let i = 0; i < 24; i++) {
    const rx = winX + ((hash(i * 3.1) * winW + t * 30) % winW);
    const ry = winY + ((hash(i * 7.7) * winH + t * 240) % winH);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8 * s, ry + 26 * s);
    ctx.stroke();
  }
  ctx.restore();

  // Window frame & mullions
  ctx.strokeStyle = '#ACA290';
  ctx.lineWidth = 12 * s;
  ctx.strokeRect(winX, winY, winW, winH);
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.5, winY);
  ctx.lineTo(winX + winW * 0.5, winY + winH);
  ctx.moveTo(winX, winY + winH * 0.56);
  ctx.lineTo(winX + winW, winY + winH * 0.56);
  ctx.stroke();

  // RIGHT BACK WALL: Chalkboard Menu + Shelves + Espresso Counter
  const cntX = W * 0.52;
  const cntW = W * 0.46;

  // Chalkboard menu
  const mbX = cntX + 34 * s;
  const mbY = H * 0.13;
  const mbW = Math.min(cntW * 0.88, 660 * s);
  const mbH = 220 * s;
  ctx.fillStyle = '#3C3228';
  ctx.fillRect(mbX - 8 * s, mbY - 8 * s, mbW + 16 * s, mbH + 16 * s);
  ctx.fillStyle = '#2A332F';
  ctx.fillRect(mbX, mbY, mbW, mbH);
  // Stylized chalk lines (abstract menu rows)
  ctx.strokeStyle = 'rgba(235, 232, 220, 0.52)';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const ly = mbY + 38 * s + i * 34 * s;
    const len = (0.35 + hash(i * 11) * 0.35) * mbW;
    ctx.beginPath();
    ctx.moveTo(mbX + 32 * s, ly);
    ctx.lineTo(mbX + 32 * s + len, ly);
    ctx.moveTo(mbX + mbW - 72 * s, ly);
    ctx.lineTo(mbX + mbW - 32 * s, ly);
    ctx.stroke();
  }

  // Illuminated white pastry display case
  const dcX = cntX + 86 * s;
  const dcY = wallH - 255 * s;
  const dcW = Math.min(cntW * 0.78, 560 * s);
  const dcH = 128 * s;
  ctx.fillStyle = '#EDEAE2';
  ctx.fillRect(dcX, dcY, dcW, dcH);
  // Glass reflection band
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(dcX, dcY, dcW, dcH * 0.42);
  // Warm pastry silhouettes inside case
  for (let i = 0; i < 4; i++) {
    const px = dcX + 32 * s + i * (dcW / 4);
    ctx.fillStyle = i % 2 === 0 ? '#B78452' : '#9E6E46';
    roundRect(ctx, px, dcY + 58 * s, 72 * s, 46 * s, 10 * s);
    ctx.fill();
  }

  // Walnut café counter
  ctx.fillStyle = '#5A4130';
  ctx.fillRect(cntX, wallH - 135 * s, cntW + 80, 150 * s);
  ctx.fillStyle = '#71533E';
  ctx.fillRect(cntX - 12 * s, wallH - 144 * s, cntW + 96, 16 * s);
  // Vertical wood panel lines
  ctx.strokeStyle = '#473225';
  ctx.lineWidth = 3 * s;
  for (let px = cntX + 40 * s; px < W + 20; px += 92 * s) {
    ctx.beginPath();
    ctx.moveTo(px, wallH - 128 * s);
    ctx.lineTo(px, wallH + 15 * s);
    ctx.stroke();
  }

  // Bar stools along counter
  for (let i = 0; i < 3; i++) {
    const sx = cntX + 120 * s + i * 190 * s;
    const sy = wallH - 36 * s;
    ctx.strokeStyle = '#6E7278';
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(sx - 28 * s, sy); ctx.lineTo(sx - 38 * s, wallH + 74 * s);
    ctx.moveTo(sx + 28 * s, sy); ctx.lineTo(sx + 38 * s, wallH + 74 * s);
    ctx.moveTo(sx - 33 * s, wallH + 34 * s); ctx.lineTo(sx + 33 * s, wallH + 34 * s);
    ctx.stroke();
    ctx.fillStyle = '#734B3A';
    roundRect(ctx, sx - 44 * s, sy - 14 * s, 88 * s, 18 * s, 6 * s);
    ctx.fill();
  }

  // Hanging ceiling pendant lamps + soft warm halos
  const lampXs = [W * 0.24, W * 0.78];
  for (const lx of lampXs) {
    const ly = H * 0.09;
    // Glow halo
    const lg = ctx.createRadialGradient(lx, ly + 18 * s, 8 * s, lx, ly + 40 * s, 290 * s);
    lg.addColorStop(0, 'rgba(255, 236, 178, 0.55)');
    lg.addColorStop(0.35, 'rgba(255, 220, 145, 0.18)');
    lg.addColorStop(1, 'rgba(255, 220, 145, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 300 * s, 0, 600 * s, 400 * s);

    // Cord & shade
    ctx.strokeStyle = '#2B2B2E';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(lx, -20);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.fillStyle = '#4B5749';
    ctx.beginPath();
    ctx.arc(lx, ly + 16 * s, 42 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Bulb glow
    ctx.fillStyle = '#FFF3CC';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 18 * s, 22 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Foreground café table + steaming coffee mugs + tiny flickering candle (unblurred foreground plane!)
 */
export function drawCafeTableForeground(ctx, { cx, topY, tableW = 460, s = 1, t = 0, mugs = [-70, 70], candleX = null }) {
  ctx.save();

  // Table pedestal
  ctx.fillStyle = '#2A2C32';
  ctx.beginPath();
  ctx.ellipse(cx, topY + 290 * s, 96 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33363C';
  ctx.fillRect(cx - 14 * s, topY + 14 * s, 28 * s, 278 * s);

  // Tabletop ellipse
  ctx.fillStyle = '#484C54';
  ctx.beginPath();
  ctx.ellipse(cx, topY + 12 * s, tableW * 0.5 * s, 22 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#565B64';
  ctx.beginPath();
  ctx.ellipse(cx, topY + 7 * s, tableW * 0.49 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coffee mugs + animated steam wisps
  for (const mx of mugs) {
    const x = cx + mx * s;
    const y = topY - 4 * s;
    // Handle
    ctx.strokeStyle = '#2D3036';
    ctx.lineWidth = 4.5 * s;
    ctx.beginPath();
    ctx.arc(x + 16 * s, y - 16 * s, 9 * s, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // Mug body
    ctx.fillStyle = '#24272D';
    roundRect(ctx, x - 16 * s, y - 34 * s, 32 * s, 36 * s, 4 * s);
    ctx.fill();
    // Subtle horizontal label band
    ctx.fillStyle = '#9C9688';
    ctx.fillRect(x - 10 * s, y - 16 * s, 20 * s, 5 * s);

    // Rising translucent steam wisps
    for (let k = 0; k < 2; k++) {
      const ph = (t * 0.75 + k * 0.5 + mx * 0.01) % 1;
      const alpha = Math.sin(ph * Math.PI) * 0.34;
      const sy0 = y - 40 * s - ph * 34 * s;
      const sway = Math.sin(t * 2.8 + k * 2.1) * 6 * s;
      ctx.strokeStyle = `rgba(245, 240, 230, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + (k - 0.5) * 7 * s, sy0);
      ctx.quadraticCurveTo(x + sway, sy0 - 18 * s, x - sway * 0.6, sy0 - 38 * s);
      ctx.stroke();
    }
  }

  // Optional tiny warm tabletop candle
  if (candleX !== null) {
    const x = cx + candleX * s;
    const y = topY - 2 * s;
    const flick = 1 + Math.sin(t * 17) * 0.08 + Math.cos(t * 29) * 0.05;

    // Candle halo
    const cg = ctx.createRadialGradient(x, y - 54 * s, 2 * s, x, y - 54 * s, 110 * s * flick);
    cg.addColorStop(0, 'rgba(255, 214, 120, 0.45)');
    cg.addColorStop(0.4, 'rgba(255, 184, 80, 0.14)');
    cg.addColorStop(1, 'rgba(255, 184, 80, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(x - 120 * s, y - 170 * s, 240 * s, 240 * s);

    // Brass saucer
    ctx.fillStyle = '#A88E56';
    roundRect(ctx, x - 20 * s, y - 6 * s, 40 * s, 8 * s, 4 * s);
    ctx.fill();
    // Wax cylinder
    ctx.fillStyle = '#9EA2A8';
    roundRect(ctx, x - 7 * s, y - 44 * s, 14 * s, 40 * s, 3 * s);
    ctx.fill();
    // Flame
    ctx.fillStyle = '#FFBE55';
    ctx.beginPath();
    ctx.ellipse(x, y - 54 * s, 5.5 * s * flick, 11 * s * flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF7D6';
    ctx.beginPath();
    ctx.ellipse(x, y - 52 * s, 2.6 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * SET 2: Rainy Night Urban Street (building facades, hedges, bench, red car, volumetric streetlamp cones, diagonal rain)
 */
export function paintStreetBackground(ctx, W, H, t = 0) {
  const s = H / 1080;
  const groundY = H * 0.81;

  // Dusk-night backdrop wall / urban facade
  const bg = ctx.createLinearGradient(0, 0, 0, groundY);
  bg.addColorStop(0, '#2B2F3B');
  bg.addColorStop(1, '#464549');
  ctx.fillStyle = bg;
  ctx.fillRect(-80, -80, W + 160, groundY + 100);

  // Subtle architectural pillars & dusk windows
  for (let i = 0; i < 5; i++) {
    const px = i * 420 * s + 60 * s;
    ctx.fillStyle = '#5B595A';
    ctx.fillRect(px, -40, 26 * s, groundY + 40);
    // Window
    const wx = px + 90 * s;
    const wy = H * 0.22;
    const lit = i === 1 || i === 3;
    ctx.fillStyle = lit ? '#70695A' : '#3C4658';
    ctx.fillRect(wx, wy, 170 * s, 210 * s);
    if (lit) {
      ctx.fillStyle = 'rgba(255, 224, 156, 0.25)';
      ctx.fillRect(wx, wy, 170 * s, 210 * s);
    }
    ctx.strokeStyle = '#33363E';
    ctx.lineWidth = 6 * s;
    ctx.strokeRect(wx, wy, 170 * s, 210 * s);
    ctx.beginPath();
    ctx.moveTo(wx + 85 * s, wy);
    ctx.lineTo(wx + 85 * s, wy + 210 * s);
    ctx.stroke();
  }

  // Rounded forest-green hedges
  ctx.fillStyle = '#29402C';
  for (let x = -40 * s; x < W + 200 * s; x += 290 * s) {
    roundRect(ctx, x, groundY - 220 * s, 265 * s, 225 * s, 68 * s);
    ctx.fill();
  }

  // Blue mailbox + red fire hydrant + wooden bench + parked crimson car
  // Mailbox
  ctx.fillStyle = '#2E569E';
  roundRect(ctx, W * 0.10, groundY - 210 * s, 88 * s, 210 * s, 14 * s);
  ctx.fill();
  ctx.fillStyle = '#C9C4B8';
  ctx.fillRect(W * 0.10 + 18 * s, groundY - 175 * s, 52 * s, 16 * s);

  // Fire hydrant
  const hx = W * 0.26;
  ctx.fillStyle = '#B82B2B';
  roundRect(ctx, hx - 22 * s, groundY - 120 * s, 44 * s, 118 * s, 10 * s);
  ctx.fill();
  ctx.fillRect(hx - 32 * s, groundY - 94 * s, 64 * s, 18 * s);
  ctx.fillRect(hx - 28 * s, groundY - 14 * s, 56 * s, 14 * s);

  // Wooden park bench
  const bx = W * 0.56;
  ctx.fillStyle = '#24272D';
  ctx.fillRect(bx - 120 * s, groundY - 110 * s, 12 * s, 110 * s);
  ctx.fillRect(bx + 108 * s, groundY - 110 * s, 12 * s, 110 * s);
  ctx.fillStyle = '#73563D';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(bx - 135 * s, groundY - 112 * s + r * 24 * s, 270 * s, 14 * s);
  }

  // Parked crimson car on far right
  const cx = W * 0.88;
  ctx.fillStyle = '#A82F2F';
  roundRect(ctx, cx - 190 * s, groundY - 150 * s, 380 * s, 100 * s, 22 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 110 * s, groundY - 150 * s);
  ctx.lineTo(cx - 55 * s, groundY - 235 * s);
  ctx.lineTo(cx + 120 * s, groundY - 235 * s);
  ctx.lineTo(cx + 165 * s, groundY - 150 * s);
  ctx.closePath();
  ctx.fill();
  // Car window
  ctx.fillStyle = '#333C4D';
  ctx.beginPath();
  ctx.moveTo(cx - 90 * s, groundY - 158 * s);
  ctx.lineTo(cx - 46 * s, groundY - 220 * s);
  ctx.lineTo(cx + 108 * s, groundY - 220 * s);
  ctx.lineTo(cx + 142 * s, groundY - 158 * s);
  ctx.closePath();
  ctx.fill();
  // Wheel
  ctx.fillStyle = '#181A1F';
  ctx.beginPath();
  ctx.arc(cx - 86 * s, groundY - 46 * s, 46 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6A6E75';
  ctx.beginPath();
  ctx.arc(cx - 86 * s, groundY - 46 * s, 24 * s, 0, Math.PI * 2);
  ctx.fill();

  // Sidewalk
  ctx.fillStyle = '#595A58';
  ctx.fillRect(-80, groundY, W + 160, H - groundY + 100);
  ctx.fillStyle = '#484947';
  ctx.fillRect(-80, groundY, W + 160, 8 * s);

  // Volumetric diagonal streetlamp light cones!
  for (const lx of [W * 0.22, W * 0.72]) {
    ctx.save();
    const cg = ctx.createLinearGradient(lx, 0, lx + 120 * s, groundY + 40 * s);
    cg.addColorStop(0, 'rgba(255, 232, 175, 0.26)');
    cg.addColorStop(0.65, 'rgba(255, 224, 155, 0.09)');
    cg.addColorStop(1, 'rgba(255, 224, 155, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(lx - 26 * s, -20);
    ctx.lineTo(lx + 42 * s, -20);
    ctx.lineTo(lx + 310 * s, groundY + 80 * s);
    ctx.lineTo(lx - 170 * s, groundY + 80 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Rain overlay (sharp mid/foreground atmospheric streaks + puddle splashes)
 */
export function drawRain(ctx, W, H, t, density = 42, alpha = 0.28) {
  const s = H / 1080;
  ctx.save();
  ctx.strokeStyle = `rgba(220, 234, 250, ${alpha})`;
  ctx.lineWidth = 2 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < density; i++) {
    const speed = 780 + hash(i * 13.7) * 420;
    const x = ((hash(i * 5.3) * (W + 300) - t * speed * 0.22) % (W + 300) + (W + 300)) % (W + 300) - 150;
    const y = ((hash(i * 9.1) * (H + 200) + t * speed) % (H + 200)) - 100;
    const len = (24 + hash(i * 2.7) * 24) * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.22, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * SET 3: Dark-Navy Conceptual Cutaway (Native Move #3)
 */
export function drawCutawayScene(ctx, W, H, {
  kicker = '',
  headline = 'IT CAN\'T TELL YOU WHY',
  accentWord = '',
  pillText = '',
  icon = 'battery-heart',   // 'battery-heart' | 'head-meter' | 'ring'
  progress = 1,
  t = 0,
}) {
  const s = Math.min(W, H) / 1080;

  // Deep navy radial gradient
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 40 * s, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  bg.addColorStop(0, '#1E2A44');
  bg.addColorStop(1, '#101624');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W * 0.5, H * 0.42);

  if (icon === 'battery-heart') {
    // Soft warm-gold / cyan radial core glow
    const pulse = 1 + Math.sin(t * 3.5) * 0.06;
    const g = ctx.createRadialGradient(0, 0, 10 * s, 0, 0, 180 * s * pulse);
    g.addColorStop(0, 'rgba(247, 195, 98, 0.55)');
    g.addColorStop(0.45, 'rgba(110, 231, 231, 0.16)');
    g.addColorStop(1, 'rgba(110, 231, 231, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 190 * s * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Minimalist cyan-white line-art heart + thin stick head diagram
    ctx.strokeStyle = '#8AE9E9';
    ctx.lineWidth = 4.5 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const hr = 78 * s * clamp(progress, 0.01, 1);
    ctx.beginPath();
    ctx.moveTo(0, hr * 0.85);
    ctx.bezierCurveTo(-hr * 1.35, hr * 0.1, -hr * 1.15, -hr * 1.0, 0, -hr * 0.35);
    ctx.bezierCurveTo(hr * 1.15, -hr * 1.0, hr * 1.35, hr * 0.1, 0, hr * 0.85);
    ctx.stroke();

    // Two minimal outline stick heads flanking the heart
    ctx.strokeStyle = 'rgba(235, 242, 255, 0.65)';
    ctx.lineWidth = 3 * s;
    for (const sx of [-195 * s, 195 * s]) {
      ctx.beginPath();
      ctx.arc(sx, 0, 56 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx - 12 * s, 56 * s); ctx.lineTo(sx - 12 * s, 96 * s);
      ctx.moveTo(sx + 12 * s, 56 * s); ctx.lineTo(sx + 12 * s, 96 * s);
      ctx.stroke();
      // Minimal dot eyes + small smile
      ctx.fillStyle = 'rgba(235, 242, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(sx - 14 * s, 4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.arc(sx + 14 * s, 4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (icon === 'ring') {
    // Golden glowing ring motif
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.55)';
    ctx.shadowColor = 'rgba(245, 196, 81, 0.65)';
    ctx.shadowBlur = 24 * s;
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.arc(0, 65 * s, 210 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();

  // Kinetic Typography
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (kicker) {
    ctx.fillStyle = 'rgba(235, 240, 248, 0.85)';
    ctx.font = `700 ${Math.round(32 * s)}px Montserrat, sans-serif`;
    ctx.fillText(kicker.toUpperCase(), W * 0.5, H * 0.67);
  }
  if (headline) {
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(243, 221, 168, 0.35)';
    ctx.shadowBlur = 18 * s;
    ctx.font = `800 ${Math.round(112 * s)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(headline.toUpperCase(), W * 0.5, H * (kicker ? 0.76 : 0.72));
    ctx.shadowBlur = 0;
  }
  if (accentWord) {
    ctx.fillStyle = '#F5C451';
    ctx.font = `800 ${Math.round(92 * s)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(accentWord.toUpperCase(), W * 0.5, H * 0.84);
  }
  if (pillText) {
    const fs = Math.round(24 * s);
    ctx.font = `700 ${fs}px Montserrat, sans-serif`;
    const pw = ctx.measureText(pillText).width + 44 * s;
    const ph = 46 * s;
    ctx.fillStyle = '#121722';
    ctx.strokeStyle = 'rgba(243, 221, 168, 0.65)';
    ctx.lineWidth = 2 * s;
    roundRect(ctx, W * 0.5 - pw / 2, H * 0.80 - ph / 2, pw, ph, ph / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(pillText, W * 0.5, H * 0.80 + 1 * s);
  }

  ctx.restore();
}
