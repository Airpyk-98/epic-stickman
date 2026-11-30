// Epic Stickman — Responsive 16:9 / 9:16 HUD, Timestamps, Thought Pills & Safe-Zone Captions
import { clamp, back } from '/core/lib.js';
import { roundRect } from './rig.js';

/**
 * Returns layout metrics that adapt cleanly between 16:9 (1920x1080) and 9:16 (1080x1920).
 */
export function layoutMetrics(W, H) {
  const portrait = H > W;
  const s = portrait ? W / 1080 : H / 1080;
  return {
    portrait,
    s,
    safeTop: portrait ? H * 0.10 : 48 * s,
    safeLeft: portrait ? 56 * s : 58 * s,
    captionY: portrait ? H * 0.77 : H * 0.905,
  };
}

/**
 * Upper-left uppercase chapter/time stamp (e.g., "8:15 P.M. · CORNER CAFÉ")
 */
export function drawTimestamp(ctx, W, H, text, alpha = 1) {
  if (!text || alpha <= 0.01) return;
  const { s, safeTop, safeLeft } = layoutMetrics(W, H);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.font = `700 ${Math.round(24 * s)}px Montserrat, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 8 * s;
  ctx.fillStyle = '#F5F2EA';
  ctx.fillText(text.toUpperCase(), safeLeft, safeTop);
  ctx.restore();
}

/**
 * Staggered dark-pill floating thought bubbles beside a character's head
 */
export function drawThoughtPills(ctx, x, y, items, s = 1, align = 'left') {
  ctx.save();
  const fs = Math.round(21 * s);
  ctx.font = `700 ${fs}px Montserrat, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  items.forEach((item, idx) => {
    const p = clamp(item.progress ?? 1, 0, 1);
    if (p <= 0.01) return;
    const sc = back(p, 1.5);
    const label = item.text.toUpperCase();
    const w = ctx.measureText(label).width + 34 * s;
    const h = 40 * s;
    const cy = y + idx * 54 * s;
    const cx = align === 'left' ? x + w * 0.5 : (align === 'right' ? x - w * 0.5 : x);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.globalAlpha = clamp(p * 1.8, 0, 1);

    ctx.fillStyle = 'rgba(18, 21, 28, 0.92)';
    ctx.strokeStyle = 'rgba(243, 221, 168, 0.55)';
    ctx.lineWidth = 1.6 * s;
    roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, 0, 1 * s);
    ctx.restore();
  });
  ctx.restore();
}

/**
 * Crisp bottom-center caption (dark pill style, safe-zone aware in 16:9 and 9:16, auto-wraps to 2 lines cleanly)
 */
export function drawCaption(ctx, W, H, text, alpha = 1) {
  if (!text || alpha <= 0.01) return;
  const { s, captionY, portrait } = layoutMetrics(W, H);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  const fs = Math.round((portrait ? 42 : 35) * s);
  ctx.font = `700 ${fs}px Montserrat, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxTextW = W * (portrait ? 0.84 : 0.78);
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxTextW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  // Balance 2-line wrap evenly if 2 lines
  if (lines.length === 2 && words.length > 4) {
    let bestSplit = 1, bestDiff = Infinity;
    for (let i = 1; i < words.length; i++) {
      const w1 = ctx.measureText(words.slice(0, i).join(' ')).width;
      const w2 = ctx.measureText(words.slice(i).join(' ')).width;
      if (w1 <= maxTextW && w2 <= maxTextW && Math.abs(w1 - w2) < bestDiff) {
        bestDiff = Math.abs(w1 - w2);
        bestSplit = i;
      }
    }
    lines[0] = words.slice(0, bestSplit).join(' ');
    lines[1] = words.slice(bestSplit).join(' ');
  }

  const lineH = fs * 1.28;
  const padX = 32 * s;
  const padY = 14 * s;
  const maxLineW = Math.max(...lines.map(l => ctx.measureText(l).width));
  const pw = Math.min(W * 0.90, maxLineW + padX * 2);
  const ph = lines.length * lineH + padY * 2;
  const cy = lines.length > 1 ? captionY - 12 * s : captionY;

  ctx.fillStyle = 'rgba(15, 17, 22, 0.86)';
  ctx.strokeStyle = 'rgba(243, 221, 168, 0.38)';
  ctx.lineWidth = 1.6 * s;
  roundRect(ctx, W * 0.5 - pw / 2, cy - ph / 2, pw, ph, 14 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  lines.forEach((ln, idx) => {
    const ly = cy + (idx - (lines.length - 1) / 2) * lineH + 1 * s;
    ctx.fillText(ln, W * 0.5, ly);
  });
  ctx.restore();
}
