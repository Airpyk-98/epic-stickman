// Shared deterministic frame renderer for "The 30-Meter Secret Inside Giza" (used by both index.html and native Skia renderer)
import { clamp, lerp, eo, eio, back, hash } from '/core/lib.js';
import { drawCharacter, roundRect, PAL } from './rig.js';
import {
  drawCachedBg,
  paintGizaTwilightStatic,
  drawGizaDynamicOverlays,
  paintKingsChamberStatic,
  paintBentPyramidStatic,
  paintWorkersTavernStatic,
  paintNileCanalStatic,
  paintStudyRoomStatic,
  drawPovEndoscopeHand,
} from './giza_sets.js';
import { drawTimestamp, drawThoughtPills, drawCaption } from './hud.js';
import { DUR, BEATS, SECTIONS, SILENCES, buildEvents, buildSubtitles } from '../timeline.js';

export { DUR, BEATS, SECTIONS, SILENCES, buildEvents, buildSubtitles };

const RESEARCHER = { type: 'hoodie', color: '#2672C2', shade: '#184D88', stroke: '#0E2948', accent: '#FFFFFF' };
const CONSPIRACIST = { type: 'sweater', color: '#DC7D2B', shade: '#A3581A', stroke: '#522A0A', accent: '#FFFFFF' };
const ARCHITECT = { type: 'coat', color: '#D8CEB8', shade: '#AFA48E', stroke: '#595244', accent: '#FFFFFF' };
const WORKER_A = { type: 'sweater', color: '#C9B896', shade: '#9C8B6C', stroke: '#4E4434', accent: '#FFFFFF' };
const WORKER_B = { type: 'sweater', color: '#A36B4C', shade: '#784C35', stroke: '#3D2518', accent: '#FFFFFF' };
const MERER = { type: 'coat', color: '#DFD5C0', shade: '#B5AA93', stroke: '#5A5243', accent: '#FFFFFF' };

function blinkAt(t, seed = 0) {
  const period = 3.7 + hash(seed * 9.3) * 1.6;
  const ph = (t + hash(seed * 3.1) * period) % period;
  if (ph < 0.06) return ph / 0.06;
  if (ph < 0.13) return 1 - (ph - 0.06) / 0.07;
  return 0;
}

export function activeBeat(t) {
  for (let i = 0; i < BEATS.length; i++) {
    if (t >= BEATS[i].t0 && t < BEATS[i].t1) return { b: BEATS[i], idx: i };
  }
  return { b: BEATS[BEATS.length - 1], idx: BEATS.length - 1 };
}

export function getTextsAt(t) {
  const { b, idx } = activeBeat(t);
  const out = [];
  if (b.cap) out.push({ id: `cap_${idx}`, text: b.cap, x0: 260, y0: 930, x1: 1660, y1: 1020 });
  if (b.headline) out.push({ id: `hl_${idx}`, text: b.headline, x0: 200, y0: 450, x1: 1720, y1: 600 });
  return out;
}

function drawPivotBanner(ctx, W, H, tag, color = '#FF6B5B', pop = 1) {
  if (!tag) return;
  const s = H / 1080;
  const sc = back(clamp(pop, 0, 1), 1.3);
  ctx.save();
  ctx.font = `800 ${Math.round(28 * s)}px "Barlow Condensed", sans-serif`;
  const w = ctx.measureText(tag).width + 34 * s;
  const h = 42 * s;
  const cx = W - 58 * s - w * 0.5;
  const cy = 44 * s + h * 0.5;
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(18, 21, 28, 0.9)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * s;
  roundRect(ctx, -w / 2, -h / 2, w, h, 10 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, 0, 1 * s);
  ctx.restore();
}

function applyCamera(ctx, W, H, cam, u) {
  let z = 1.0;
  if (cam === 'push') z = lerp(1.0, 1.07, eo(u));
  else if (cam === 'slow_push') z = lerp(1.0, 1.045, eio(u));
  else if (cam === 'push_tight') z = lerp(1.0, 1.09, eo(u));
  else if (cam === 'slow_pull') z = lerp(1.06, 1.0, eio(u));
  if (Math.abs(z - 1) > 0.0005) {
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(z, z);
    ctx.translate(-W * 0.5, -H * 0.5);
  }
}

function drawGizaHook(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'giza_twilight', W, H, 0, paintGizaTwilightStatic);
  drawGizaDynamicOverlays(ctx, W, H, t, { showXray: !!b.xray, showMuons: !!b.muons, showTesla: !!b.tesla });

  if (b.gps) {
    const a = lerp(0.5, 1, clamp(dt / 0.30, 0, 1));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.font = `800 ${Math.round(54 * s)}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = '#FFE4A1';
    ctx.fillText('29.9792458° N', W * 0.50, H * 0.14);
    ctx.font = `700 ${Math.round(22 * s)}px Montserrat, sans-serif`;
    ctx.fillStyle = '#FF7B6B';
    ctx.fillText('SPEED OF LIGHT: 299,792,458 M/S  ·  30M SEALED VOID', W * 0.50, H * 0.195);
    ctx.restore();
  }

  const bPop = back(clamp(dt / 0.32, 0, 1), 1.4);
  drawCharacter(ctx, {
    x: W * 0.27, y: H * 0.87, h: 350 * s, facing: 1, lightDir: -1, rimPx: 4.5,
    breathe: t * 2.1, headTilt: Math.sin(t * 1.1) * 0.03,
    outfit: RESEARCHER, face: { expr: b.lExpr || 'shock', blink: blinkAt(t, 1), lookY: -0.25 },
    badge: b.lBadge ? { text: b.lBadge, color: '#FFE4A1', scale: bPop, alert: 0.35 } : null,
  });
  drawCharacter(ctx, {
    x: W * 0.74, y: H * 0.87, h: 350 * s, facing: -1, lightDir: 1, rimPx: 4.5,
    breathe: t * 2.1 + 1.2, headTilt: Math.sin(t * 1.3 + 1) * 0.03,
    outfit: CONSPIRACIST, hair: 'clip', hairAccent: '#F5C451', armPose: 'raise',
    face: { expr: b.rExpr || 'smug', blink: blinkAt(t, 2), lookY: -0.2 },
    badge: b.rBadge ? { text: b.rBadge, color: '#FF7B6B', scale: bPop, alert: b.rAlert || 0.5 } : null,
  });
  ctx.restore();
}

function drawStudyTalk(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'study_room', W, H, 5.5, paintStudyRoomStatic);

  const bPop = back(clamp(dt / 0.28, 0, 1), 1.4);
  const aL = drawCharacter(ctx, {
    x: W * 0.34, y: H * 0.86, h: 430 * s, facing: 1, lightDir: -1, rimPx: 5.5,
    breathe: t * 2.0, armPose: b.lArm || 'rest', headTilt: Math.sin(t * 1.2) * 0.025,
    outfit: RESEARCHER, face: { expr: b.lExpr || 'tired', blink: blinkAt(t, 3) },
    badge: b.lBadge ? { text: b.lBadge, color: '#8CE8BE', scale: bPop, alert: 0.1 } : null,
  });
  const aR = drawCharacter(ctx, {
    x: W * 0.66, y: H * 0.86, h: 430 * s, facing: -1, lightDir: 1, rimPx: 5.5,
    breathe: t * 2.2 + 1.1, armPose: b.rArm || 'rest', headTilt: Math.sin(t * 1.4 + 2) * 0.03,
    outfit: CONSPIRACIST, hair: 'clip', hairAccent: '#F5C451',
    face: { expr: b.rExpr || 'smug', blink: blinkAt(t, 4) },
    badge: b.rBadge ? { text: b.rBadge, color: '#F5C451', scale: bPop, alert: 0.35 } : null,
  });

  if (b.pills && b.pills.length) {
    const items = b.pills.map((text, i) => ({ text, progress: clamp((dt - 0.25 - i * 0.35) / 0.28, 0, 1) }));
    if (b.pillSide === 'left') drawThoughtPills(ctx, aL.headX - 105 * s, aL.headY - 35 * s, items, s, 'right');
    else drawThoughtPills(ctx, aR.headX + 105 * s, aR.headY - 35 * s, items, s, 'left');
  }
  ctx.restore();
}

function drawStudyCU(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'study_room', W, H, 15.0, paintStudyRoomStatic);

  const isLeft = b.who === 'left';
  const bPop = back(clamp(dt / 0.26, 0, 1), 1.5);
  const anc = drawCharacter(ctx, {
    x: isLeft ? W * 0.39 : W * 0.61,
    y: H * 1.28, h: 920 * s,
    facing: isLeft ? 1 : -1,
    lightDir: isLeft ? -1 : 1,
    rimPx: 8.5, breathe: t * 2.4,
    outfit: isLeft ? RESEARCHER : CONSPIRACIST,
    hair: isLeft ? null : 'clip', hairAccent: '#F5C451',
    face: { expr: b.expr || 'shock', blink: blinkAt(t, isLeft ? 5 : 6) },
    badge: b.badge ? { text: b.badge, color: b.badgeCol || '#FF6B5B', scale: bPop, alert: b.alert || 0.7 } : null,
  });

  if (b.pills && b.pills.length) {
    const items = b.pills.map((text, i) => ({ text, progress: clamp((dt - 0.25 - i * 0.35) / 0.28, 0, 1) }));
    if (isLeft) drawThoughtPills(ctx, anc.headX + 185 * s, anc.headY - 35 * s, items, s, 'left');
    else drawThoughtPills(ctx, anc.headX - 185 * s, anc.headY - 35 * s, items, s, 'right');
  }
  ctx.restore();
}

function drawCutawayCard(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 40 * s, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, '#1E2A44'); bg.addColorStop(1, '#0E1420');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const pIcon = lerp(0.82, 1.0, back(clamp(dt / 0.30, 0, 1), 1.2));
  const pulse = 1 + Math.sin(t * 3.4) * 0.05;

  ctx.save();
  ctx.translate(W * 0.5, H * 0.34);
  ctx.scale(pIcon, pIcon);
  const g = ctx.createRadialGradient(0, 0, 10 * s, 0, 0, 170 * s * pulse);
  g.addColorStop(0, 'rgba(245, 196, 81, 0.36)');
  g.addColorStop(0.5, 'rgba(110, 231, 245, 0.12)');
  g.addColorStop(1, 'rgba(110, 231, 245, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 175 * s * pulse, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#8AE9E9'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (b.icon === 'pyramid_q' || b.icon === 'angle') {
    ctx.beginPath(); ctx.moveTo(0, -82 * s); ctx.lineTo(-96 * s, 68 * s); ctx.lineTo(96 * s, 68 * s); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#F5C451'; ctx.font = `800 ${Math.round(78 * s)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.icon === 'angle' ? '54°?' : '?', 0, 12 * s);
  } else if (b.icon === 'loop_arrow') {
    ctx.strokeStyle = '#F5C451';
    ctx.beginPath(); ctx.arc(0, 0, 68 * s, 0.35, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(56 * s, -48 * s); ctx.lineTo(66 * s, -22 * s); ctx.lineTo(38 * s, -26 * s); ctx.stroke();
  } else if (b.icon === 'scroll' || b.icon === 'ruler') {
    roundRect(ctx, -84 * s, -54 * s, 168 * s, 108 * s, 12 * s); ctx.stroke();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(-54 * s, i * 24 * s); ctx.lineTo(54 * s, i * 24 * s); ctx.stroke();
    }
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 72 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#F5C451';
    ctx.beginPath(); ctx.arc(0, 0, 42 * s, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();

  const pK = lerp(0.55, 1, clamp(dt / 0.22, 0, 1));
  const pH = lerp(0.45, 1, clamp((dt - 0.06) / 0.25, 0, 1));
  const pA = lerp(0.30, 1, clamp((dt - 0.16) / 0.28, 0, 1));
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

  if (b.kicker) {
    ctx.globalAlpha = pK;
    ctx.fillStyle = '#8AE9E9';
    ctx.font = `700 ${Math.round(30 * s)}px Montserrat, sans-serif`;
    ctx.fillText(b.kicker, W * 0.5, H * 0.55 + (1 - eo(pK)) * 18 * s);
  }
  if (b.headline) {
    ctx.globalAlpha = pH;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(108 * s)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(b.headline, W * 0.5, H * 0.65 + (1 - eo(pH)) * 22 * s);
  }
  if (b.accent) {
    ctx.globalAlpha = pA;
    ctx.fillStyle = '#F5C451';
    ctx.font = `800 ${Math.round(64 * s)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(b.accent, W * 0.5, H * 0.745 + (1 - eo(pA)) * 18 * s);
  }
  ctx.restore();
}

function drawOrionFlip(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 40 * s, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, '#1E2A44'); bg.addColorStop(1, '#0F1522');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(243, 221, 168, 0.25)'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.14); ctx.lineTo(W * 0.5, H * 0.64); ctx.stroke();

  const orion = [[0.20, 0.44], [0.27, 0.38], [0.35, 0.36]];
  ctx.strokeStyle = 'rgba(110, 231, 245, 0.48)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); orion.forEach(([px, py], i) => i ? ctx.lineTo(W * px, H * py) : ctx.moveTo(W * px, H * py)); ctx.stroke();
  for (const [px, py] of orion) {
    const g = ctx.createRadialGradient(W * px, H * py, 2 * s, W * px, H * py, 34 * s);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, 'rgba(110, 231, 245, 0.85)'); g.addColorStop(1, 'rgba(110, 231, 245, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W * px, H * py, 34 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8AE9E9'; ctx.font = `700 ${Math.round(28 * s)}px Montserrat, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText("ORION'S BELT (KINKS SOUTH ↓)", W * 0.27, H * 0.56);

  const giza = [[0.64, 0.44], [0.72, 0.38], [0.80, 0.28]];
  ctx.strokeStyle = 'rgba(245, 196, 81, 0.6)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); giza.forEach(([px, py], i) => i ? ctx.lineTo(W * px, H * py) : ctx.moveTo(W * px, H * py)); ctx.stroke();
  for (const [px, py] of giza) {
    ctx.fillStyle = '#F5C451';
    ctx.beginPath(); ctx.moveTo(W * px, H * py - 24 * s); ctx.lineTo(W * px - 26 * s, H * py + 18 * s); ctx.lineTo(W * px + 26 * s, H * py + 18 * s); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#F5C451';
  ctx.fillText('GIZA PYRAMIDS (KINKS NORTH ↑)', W * 0.72, H * 0.56);

  if (b.showStamp) {
    const sc = back(clamp(dt / 0.25, 0, 1), 1.6);
    ctx.save();
    ctx.translate(W * 0.72, H * 0.38); ctx.rotate(-0.14); ctx.scale(sc, sc);
    ctx.strokeStyle = '#FF5C5C'; ctx.lineWidth = 6 * s;
    roundRect(ctx, -210 * s, -44 * s, 420 * s, 88 * s, 10 * s);
    ctx.fillStyle = 'rgba(255, 92, 92, 0.16)'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF6B6B'; ctx.font = `800 ${Math.round(52 * s)}px "Barlow Condensed", sans-serif`; ctx.textBaseline = 'middle';
    ctx.fillText('MAP FLIPPED 180°!', 0, 2 * s);
    ctx.restore();
  }

  drawCharacter(ctx, {
    x: W * 0.89, y: H * 0.96, h: 310 * s, facing: -1, lightDir: -1, rimPx: 4,
    breathe: t * 2.1, outfit: CONSPIRACIST, hair: 'clip', hairAccent: '#F5C451',
    face: { expr: b.showStamp ? 'worried' : 'smug', blink: blinkAt(t, 7) },
    badge: { text: b.rBadge || '41% ↓', color: b.showStamp ? '#FF7B6B' : '#F5C451', scale: 1, alert: b.showStamp ? 0.7 : 0.2 },
  });

  ctx.fillStyle = '#FFFFFF'; ctx.font = `800 ${Math.round(78 * s)}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center';
  ctx.fillText(b.showStamp ? 'ED KRUPP PROVED THEY TURNED IT UPSIDE DOWN' : "DO THE THREE PYRAMIDS MIRROR ORION'S BELT?", W * 0.45, H * 0.74);
}

function drawKingsChamberScene(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'kings_chamber', W, H, 6.0, paintKingsChamberStatic);

  ctx.fillStyle = 'rgba(20, 22, 26, 0.86)'; ctx.strokeStyle = '#FFE4A1'; ctx.lineWidth = 2.5 * s;
  roundRect(ctx, W * 0.36, 46 * s, W * 0.28, 66 * s, 14 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFE4A1'; ctx.font = `800 ${Math.round(42 * s)}px "Barlow Condensed", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('80-TONNE ASWAN GRANITE SLAB', W * 0.50, 80 * s);

  const bPop = back(clamp(dt / 0.3, 0, 1), 1.4);
  const a1 = drawCharacter(ctx, {
    x: W * 0.34, y: H * 0.85, h: 430 * s, facing: 1, lightDir: -1, rimPx: 5.5, breathe: t * 2.1,
    outfit: RESEARCHER, face: { expr: b.lExpr || 'shock', blink: blinkAt(t, 8), lookY: -0.3 },
    badge: b.lBadge ? { text: b.lBadge, color: '#FFE4A1', scale: bPop, alert: 0.45 } : null,
  });
  drawCharacter(ctx, {
    x: W * 0.66, y: H * 0.85, h: 430 * s, facing: -1, lightDir: 1, rimPx: 5.5, breathe: t * 2.2 + 1,
    outfit: CONSPIRACIST, hair: 'clip', hairAccent: '#F5C451', armPose: 'hips',
    face: { expr: b.rExpr || 'smug', blink: blinkAt(t, 9), lookY: -0.2 },
    badge: b.rBadge ? { text: b.rBadge, color: '#F5C451', scale: bPop, alert: 0.3 } : null,
  });

  if (b.pills) {
    const items = b.pills.map((text, i) => ({ text, progress: clamp((dt - 0.3 - i * 0.35) / 0.28, 0, 1) }));
    drawThoughtPills(ctx, a1.headX - 110 * s, a1.headY - 40 * s, items, s, 'right');
  }
  ctx.restore();
}

function drawBentPyramidScene(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'bent_pyramid', W, H, 3.5, paintBentPyramidStatic);

  const px = W * 0.62, py = H * 0.78;
  ctx.save();
  ctx.strokeStyle = '#FF6B5B'; ctx.lineWidth = 3.5 * s; ctx.setLineDash([12 * s, 8 * s]);
  ctx.beginPath(); ctx.moveTo(px - 360 * s, py); ctx.lineTo(px - 80 * s, py - 395 * s); ctx.stroke();
  ctx.setLineDash([]);

  const p1 = back(clamp(dt / 0.3, 0, 1), 1.4);
  const p2 = back(clamp((dt - 0.55) / 0.3, 0, 1), 1.4);
  ctx.fillStyle = 'rgba(20, 22, 26, 0.88)';
  if (p1 > 0.01) {
    roundRect(ctx, px - 275 * s, py - 245 * s, 210 * s, 44 * s, 10 * s); ctx.fill();
    ctx.fillStyle = '#FF7B6B'; ctx.font = `700 ${Math.round(22 * s)}px Montserrat, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('54° → CRACKING!', px - 170 * s, py - 223 * s);
  }
  if (p2 > 0.01) {
    ctx.fillStyle = 'rgba(20, 22, 26, 0.88)';
    roundRect(ctx, px - 120 * s, py - 460 * s, 220 * s, 44 * s, 10 * s); ctx.fill();
    ctx.fillStyle = '#8CE8BE';
    ctx.fillText('43° → "NAILED IT"', px - 10 * s, py - 438 * s);
  }
  ctx.restore();

  const shake = Math.sin(t * 28) * 1.5 * s;
  const arch = drawCharacter(ctx, {
    x: W * 0.17 + shake, y: H * 0.86, h: 430 * s, facing: 1, lightDir: -1, rimPx: 5.5,
    rimColor: PAL.rimDay, outfit: ARCHITECT, armPose: 'raise', breathe: t * 3.0,
    face: { expr: 'worried', blink: blinkAt(t, 10) },
    badge: { text: '18% PANIC', color: '#FF7B6B', scale: p1, alert: 0.75 },
  });
  drawThoughtPills(ctx, arch.headX + 95 * s, arch.headY - 45 * s, [
    { text: 'JUST BEND IT AT 43°.', progress: clamp((dt - 0.35) / 0.25, 0, 1) },
    { text: 'NOBODY WILL NOTICE.', progress: clamp((dt - 1.1) / 0.25, 0, 1) },
  ], s, 'left');
  ctx.restore();
}

function drawTavernScene(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  drawCachedBg(ctx, 'workers_tavern', W, H, 5.5, paintWorkersTavernStatic);

  const cheer = b.clink ? Math.abs(Math.sin(t * 4.2)) * 8 * s : 0;
  drawCharacter(ctx, {
    x: W * 0.36, y: H * 0.87 - cheer * 0.4, h: 440 * s, facing: 1, lightDir: -1, rimPx: 6,
    outfit: WORKER_A, armPose: b.clink ? 'reach' : 'rest', breathe: t * 2.2,
    face: { expr: 'happy', blink: blinkAt(t, 11) },
    badge: { text: '99% MORALE', color: '#8CE8BE', scale: 1, alert: 0 },
  });
  drawCharacter(ctx, {
    x: W * 0.64, y: H * 0.87 - cheer * 0.4, h: 440 * s, facing: -1, lightDir: -1, rimPx: 6,
    outfit: WORKER_B, hair: 'spiky', armPose: b.clink ? 'reach' : 'rest', breathe: t * 2.2 + 1,
    face: { expr: 'happy', blink: blinkAt(t, 12) },
    badge: { text: '4,000 LBS BEEF', color: '#F5C451', scale: 1, alert: 0 },
  });

  if (b.clink) {
    const mx = W * 0.50, my = H * 0.56 - cheer;
    ctx.save();
    ctx.fillStyle = '#B87449';
    roundRect(ctx, mx - 46 * s, my - 22 * s, 36 * s, 48 * s, 6 * s); ctx.fill();
    roundRect(ctx, mx + 10 * s, my - 22 * s, 36 * s, 48 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#FFF3D1';
    ctx.beginPath(); ctx.arc(mx - 28 * s, my - 24 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 28 * s, my - 24 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFE4A1'; ctx.lineWidth = 3.5 * s; ctx.lineCap = 'round';
    for (let a = -0.9; a <= 0.9; a += 0.45) {
      ctx.beginPath();
      ctx.moveTo(mx + Math.sin(a) * 18 * s, my - 46 * s);
      ctx.lineTo(mx + Math.sin(a) * 38 * s, my - 70 * s);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawNileMererScene(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  drawCachedBg(ctx, 'nile_canal', W, H, 15.0, paintNileCanalStatic);

  drawCharacter(ctx, {
    x: W * 0.34, y: H * 1.24, h: 880 * s, facing: 1, lightDir: -1, rimPx: 8.5,
    outfit: MERER, armPose: 'phone', lean: 0.04, breathe: t * 1.8,
    face: { expr: 'tired', blink: blinkAt(t, 13), lookY: 0.15 },
    badge: { text: '12% PATIENCE', color: '#FF9E6B', icon: 'battery', pct: 0.12, scale: 1, alert: 0.45 },
  });

  const px = W * 0.70, py = H * 0.54 + Math.sin(t * 1.5) * 4 * s;
  ctx.save();
  ctx.translate(px, py); ctx.rotate(-0.03);
  ctx.fillStyle = '#E8D9B5'; ctx.strokeStyle = '#7A6340'; ctx.lineWidth = 5 * s;
  roundRect(ctx, -205 * s, -225 * s, 410 * s, 450 * s, 14 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4A3624'; ctx.font = `800 ${Math.round(34 * s)}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center';
  ctx.fillText('DIARY OF MERER · 2560 BCE', 0, -162 * s);
  ctx.font = `700 ${Math.round(20 * s)}px Montserrat, sans-serif`; ctx.textAlign = 'left';
  const lines = [
    'DAY 14: Hauled Tura limestone.',
    'DAY 15: Waited at Ro-She dam.',
    'DAY 16: Sailed canal to Khufu.',
    'DAY 17: Still zero UFOs.',
  ];
  const maxLines = b.lineCount || 4;
  lines.slice(0, maxLines).forEach((ln, i) => {
    const a = clamp((dt - i * 0.35) / 0.25, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = i === 3 ? '#B8332A' : '#3A2E22';
    ctx.fillText(ln, -172 * s, -92 * s + i * 58 * s);
  });
  ctx.restore();
}

function drawMuonXrayScene(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'giza_twilight', W, H, 0, paintGizaTwilightStatic);
  drawGizaDynamicOverlays(ctx, W, H, t, { showXray: true, showMuons: true });

  const vx = W * 0.50 - 22 * s, vy = H * 0.78 - 275 * s;
  const p = lerp(0.5, 1, clamp(dt / 0.30, 0, 1));
  ctx.save();
  ctx.globalAlpha = p;
  ctx.strokeStyle = '#FF7B6B'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(vx + 72 * s, vy - 18 * s); ctx.lineTo(W * 0.65, vy - 110 * s); ctx.stroke();
  ctx.fillStyle = 'rgba(18, 21, 28, 0.92)';
  roundRect(ctx, W * 0.65, vy - 166 * s, 545 * s, 96 * s, 12 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FF7B6B'; ctx.font = `800 ${Math.round(32 * s)}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'left';
  ctx.fillText('SCANPYRAMIDS BIG VOID (2017 · NATURE)', W * 0.665, vy - 124 * s);
  ctx.fillStyle = '#FFFFFF'; ctx.font = `600 ${Math.round(19 * s)}px Montserrat, sans-serif`;
  ctx.fillText('≥ 30 METERS LONG · SEALED 4,500 YRS', W * 0.665, vy - 90 * s);

  ctx.fillStyle = 'rgba(18, 21, 28, 0.9)'; ctx.strokeStyle = '#6EE7E7';
  roundRect(ctx, W * 0.08, H * 0.32, 340 * s, 72 * s, 12 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6EE7E7'; ctx.font = `700 ${Math.round(21 * s)}px Montserrat, sans-serif`;
  ctx.fillText('COSMIC-RAY MUON X-RAY', W * 0.095, H * 0.355);
  ctx.fillStyle = '#FFFFFF'; ctx.font = `600 ${Math.round(17 * s)}px Montserrat, sans-serif`;
  ctx.fillText('NAGOYA · KEK · CEA DETECTORS', W * 0.095, H * 0.382);
  ctx.restore();
  ctx.restore();
}

function drawEndoscopePovScene(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  ctx.save();
  applyCamera(ctx, W, H, b.cam, u);
  drawCachedBg(ctx, 'kings_chamber', W, H, 16.0, paintKingsChamberStatic);
  const rise = (1 - eo(clamp(dt / 0.45, 0, 1))) * 90 * s;
  drawPovEndoscopeHand(ctx, { x: W * 0.50, y: H * 0.48 + rise, scale: 1.85 * s, rimColor: PAL.rimWarm, t });
  ctx.restore();
}

function drawGoldenRingFinale(ctx, W, H, t, b, u, dt) {
  const s = H / 1080;
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 40 * s, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, '#1E2A44'); bg.addColorStop(1, '#0E1420');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const pulse = 1 + Math.sin(t * 2.2) * 0.025;
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 196, 81, 0.25)'; ctx.lineWidth = 18 * s;
  ctx.beginPath(); ctx.arc(W * 0.50, H * 0.56, 255 * s * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(245, 196, 81, 0.72)'; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.arc(W * 0.50, H * 0.56, 255 * s * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF'; ctx.font = `700 ${Math.round(34 * s)}px Montserrat, sans-serif`;
  ctx.fillText('NO ALIENS REQUIRED — HUMANS ENGINEERED IT', W * 0.50, H * 0.14);
  ctx.fillStyle = '#F5C451'; ctx.font = `800 ${Math.round(92 * s)}px "Barlow Condensed", sans-serif`;
  ctx.fillText('AND THE 30M BIG VOID IS STILL UNOPENED.', W * 0.50, H * 0.23);
  ctx.restore();

  drawCharacter(ctx, {
    x: W * 0.36, y: H * 0.85, h: 320 * s, facing: 1, lightDir: -1, rimPx: 4, breathe: t * 2,
    outfit: RESEARCHER, face: { expr: 'happy', blink: blinkAt(t, 14) },
    badge: { text: 'SOLVED*', color: '#8CE8BE', scale: 1, alert: 0 },
  });
  drawCharacter(ctx, {
    x: W * 0.50, y: H * 0.85, h: 320 * s, facing: 1, lightDir: -1, rimPx: 4, breathe: t * 2 + 1,
    outfit: CONSPIRACIST, hair: 'clip', hairAccent: '#F5C451',
    face: { expr: 'happy', blink: blinkAt(t, 15) },
    badge: { text: '100% HUMAN GENIUS', color: '#F5C451', scale: 1, alert: 0.25 },
  });
  drawCharacter(ctx, {
    x: W * 0.64, y: H * 0.85, h: 320 * s, facing: -1, lightDir: 1, rimPx: 4, breathe: t * 1.8 + 2,
    outfit: MERER, face: { expr: 'tired', blink: blinkAt(t, 16) },
    badge: { text: '12% PATIENCE', color: '#FF9E6B', scale: 1, alert: 0 },
  });
}

export function renderFrame(ctx, W, H, t) {
  ctx.clearRect(0, 0, W, H);
  const { b } = activeBeat(t);
  const dt = Math.max(0, t - b.t0);
  const u = clamp(dt / Math.max(0.01, b.t1 - b.t0), 0, 1);

  switch (b.scene) {
    case 'giza_hook':     drawGizaHook(ctx, W, H, t, b, u, dt); break;
    case 'study_talk':    drawStudyTalk(ctx, W, H, t, b, u, dt); break;
    case 'study_cu':      drawStudyCU(ctx, W, H, t, b, u, dt); break;
    case 'cutaway_card':  drawCutawayCard(ctx, W, H, t, b, u, dt); break;
    case 'orion_flip':    drawOrionFlip(ctx, W, H, t, b, u, dt); break;
    case 'kings_chamber': drawKingsChamberScene(ctx, W, H, t, b, u, dt); break;
    case 'bent_pyramid':  drawBentPyramidScene(ctx, W, H, t, b, u, dt); break;
    case 'tavern':        drawTavernScene(ctx, W, H, t, b, u, dt); break;
    case 'nile_merer':    drawNileMererScene(ctx, W, H, t, b, u, dt); break;
    case 'muon_xray':     drawMuonXrayScene(ctx, W, H, t, b, u, dt); break;
    case 'endoscope_pov': drawEndoscopePovScene(ctx, W, H, t, b, u, dt); break;
    case 'golden_ring':   drawGoldenRingFinale(ctx, W, H, t, b, u, dt); break;
  }

  if (b.ts) drawTimestamp(ctx, W, H, b.ts, lerp(0.5, 1, clamp(dt / 0.2, 0, 1)));
  if (b.banner) drawPivotBanner(ctx, W, H, b.banner, b.bcol || '#F5C451', dt / 0.25);
  if (b.cap) {
    const cAlpha = Math.min(lerp(0.6, 1, clamp(dt / 0.2, 0, 1)), clamp((b.t1 - t) / 0.16, 0, 1));
    drawCaption(ctx, W, H, b.cap, cAlpha);
  }
}
