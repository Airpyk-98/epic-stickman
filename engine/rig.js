// Epic Stickman — Character Rig, Directional Rim Light, Parametric Face, POV Hand & Floating Badge
import { clamp, lerp, back } from '/core/lib.js';

export const PAL = {
  body: '#0D0E12',
  bodyLift: '#242730',
  rimWarm: '#F3DDA8',
  rimDay: '#EDE4C8',
  rimCool: '#C6DCF2',
  face: '#FFFFFF',
  badgeBg: '#14161A',
  badgeBorder: 'rgba(243, 221, 168, 0.72)',
};

// Offscreen scratch buffer for clean silhouette rim-light compositing without internal seam bleed
let _buf = null;
function getBuf(w, h) {
  if (!_buf) _buf = document.createElement('canvas');
  if (_buf.width !== w || _buf.height !== h) { _buf.width = w; _buf.height = h; }
  return _buf;
}

/**
 * Draw a rim-lit Epic Stickman character in local coordinates where (0, 0) is feet-center on the ground
 * (or seat-base when seated=true) and unit height `h` (~360px at medium scale).
 */
export function drawCharacter(ctx, opts) {
  const {
    x = 0, y = 0, h = 360,
    facing = 1,            // +1 looking right, -1 looking left
    lightDir = -1,         // -1 light from left (rim on left), +1 light from right
    rimColor = PAL.rimWarm,
    rimPx = 5.5,           // screen-feel rim thickness in local units (auto-scaled lightly with h)
    pose = 'stand',        // 'stand' | 'sit' | 'walk' | 'lean'
    walkPhase = 0,
    headTilt = 0,          // radians
    lean = 0,              // torso lean radians (+ forward in facing dir)
    armPose = 'rest',      // 'rest' | 'table' | 'raise' | 'phone' | 'hips' | 'reach'
    breathe = 0,           // 0..1 sine breath
    outfit = {
      type: 'hoodie',      // 'hoodie' | 'sweater' | 'jacket' | 'apron' | 'coat'
      color: '#2574C8',
      shade: '#1A5291',
      stroke: '#0F2E52',
      accent: '#FFFFFF',
    },
    hair = null,           // null | 'clip' | 'spiky' | 'bun' | 'bob' | 'beanie'
    hairAccent = '#F5C451',
    glasses = false,
    face = {
      expr: 'neutral',     // 'neutral'|'tired'|'happy'|'shock'|'worried'|'angry'|'smug'
      blink: 0,            // 0 open .. 1 closed
      talk: 0,             // 0..1 mouth open
      lookY: 0,            // -1 up .. +1 down
    },
    badge = null,          // { text: '14%', color: '#FFFFFF', bg: '#14161A', scale: 1, alert: 0, icon: 'battery'|null, pct: 0.14 }
  } = opts;

  const s = h / 360;
  const headR = 46 * s;
  const limbW = 14 * s;
  const breathY = Math.sin(breathe) * 2.2 * s;

  // Compute skeleton anchors in character-local space (y up is negative)
  const hipY = pose === 'sit' ? -110 * s : -148 * s;
  const shoulderY = (pose === 'sit' ? -224 * s : -258 * s) + breathY;
  const torsoLeanX = Math.sin(lean) * 34 * s * facing;
  const shX = torsoLeanX;
  const neckTopX = shX + Math.sin(lean) * 14 * s * facing;
  const neckTopY = shoulderY - 22 * s;
  const headCX = neckTopX + Math.sin(headTilt) * headR * 0.18;
  const headCY = neckTopY - headR * 0.86;

  // Limb helper
  const drawBodyPass = (c, isRim) => {
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';

    const fillBody = isRim ? rimColor : PAL.body;
    const fillOutfit = isRim ? rimColor : outfit.color;
    const strokeCol = isRim ? rimColor : (outfit.stroke || '#11141B');

    // 1. LEGS
    c.strokeStyle = fillBody;
    c.lineWidth = limbW;
    if (pose === 'sit') {
      // Seated thighs forward + shins down
      const kneeX = 56 * s * facing;
      const kneeY = hipY + 4 * s;
      const footX = 54 * s * facing;
      const footY = 0;
      for (const off of [-7 * s, 7 * s]) {
        c.beginPath();
        c.moveTo(off * 0.4, hipY);
        c.lineTo(kneeX + off * 0.4, kneeY);
        c.lineTo(footX + off * 0.5, footY - 4 * s);
        c.lineTo(footX + off * 0.5 + 18 * s * facing, footY - 4 * s);
        c.stroke();
      }
    } else if (pose === 'walk') {
      const a = Math.sin(walkPhase) * 36 * s;
      const liftA = Math.max(0, -Math.cos(walkPhase)) * 12 * s;
      const liftB = Math.max(0, Math.cos(walkPhase)) * 12 * s;
      const legs = [
        { fx: a * facing, fy: -liftA, kx: a * 0.55 * facing + 8 * s * facing },
        { fx: -a * facing, fy: -liftB, kx: -a * 0.55 * facing + 8 * s * facing },
      ];
      for (const lg of legs) {
        c.beginPath();
        c.moveTo(0, hipY);
        c.quadraticCurveTo(lg.kx, hipY * 0.5, lg.fx, lg.fy - 4 * s);
        c.lineTo(lg.fx + 16 * s * facing, lg.fy - 4 * s);
        c.stroke();
      }
    } else {
      // Standing clean two-leg stance
      for (const ox of [-9 * s, 9 * s]) {
        c.beginPath();
        c.moveTo(ox * 0.65, hipY);
        c.lineTo(ox, -4 * s);
        c.lineTo(ox + 15 * s * facing, -4 * s);
        c.stroke();
      }
    }

    // 2. BACK HOOD LOBE (if hoodie)
    if (outfit.type === 'hoodie') {
      c.fillStyle = fillOutfit;
      c.strokeStyle = strokeCol;
      c.lineWidth = isRim ? 1 : 2.2 * s;
      c.beginPath();
      c.moveTo(shX - 6 * s * facing, shoulderY - 8 * s);
      c.bezierCurveTo(
        shX - 42 * s * facing, shoulderY - 22 * s,
        shX - 44 * s * facing, shoulderY + 22 * s,
        shX - 18 * s * facing, shoulderY + 26 * s
      );
      c.closePath();
      c.fill();
      if (!isRim) c.stroke();
    }

    // 3. TORSO GARMENT
    const topW = 24 * s;
    const botW = outfit.type === 'coat' ? 32 * s : 27 * s;
    const hemY = outfit.type === 'coat' ? hipY + 34 * s : hipY + 12 * s;
    c.fillStyle = fillOutfit;
    c.strokeStyle = strokeCol;
    c.lineWidth = isRim ? 1 : 2.2 * s;
    c.beginPath();
    c.moveTo(shX - topW, shoulderY + 4 * s);
    c.quadraticCurveTo(shX, shoulderY - 6 * s, shX + topW, shoulderY + 4 * s);
    c.lineTo(botW, hemY);
    c.quadraticCurveTo(0, hemY + 5 * s, -botW, hemY);
    c.closePath();
    c.fill();

    if (!isRim) {
      // Subtle vertical shadow strip on shadow side
      c.save();
      c.clip();
      c.fillStyle = outfit.shade || 'rgba(0,0,0,0.18)';
      const side = -lightDir;
      c.fillRect(side > 0 ? 4 * s : -botW - 4 * s, shoulderY - 12 * s, botW, hemY - shoulderY + 24 * s);
      c.restore();
      c.stroke();

      // Garment details
      if (outfit.type === 'hoodie') {
        // Neck black triangle + white drawstrings
        c.fillStyle = PAL.body;
        c.beginPath();
        c.arc(shX + 6 * s * facing, shoulderY + 8 * s, 11 * s, 0, Math.PI);
        c.fill();

        c.strokeStyle = outfit.accent || '#FFFFFF';
        c.lineWidth = 2.6 * s;
        const d1x = shX + 3 * s * facing;
        const d2x = shX + 12 * s * facing;
        c.beginPath();
        c.moveTo(d1x, shoulderY + 6 * s);
        c.lineTo(d1x - 1 * s * facing, shoulderY + 44 * s);
        c.moveTo(d2x, shoulderY + 6 * s);
        c.lineTo(d2x + 1 * s * facing, shoulderY + 40 * s);
        c.stroke();
        c.fillStyle = outfit.accent || '#FFFFFF';
        c.beginPath();
        c.arc(d1x - 1 * s * facing, shoulderY + 45 * s, 2.2 * s, 0, Math.PI * 2);
        c.arc(d2x + 1 * s * facing, shoulderY + 41 * s, 2.2 * s, 0, Math.PI * 2);
        c.fill();

        // Kangaroo pocket line
        c.strokeStyle = strokeCol;
        c.lineWidth = 1.8 * s;
        c.beginPath();
        c.moveTo(-14 * s, hemY - 24 * s);
        c.lineTo(14 * s, hemY - 24 * s);
        c.lineTo(18 * s, hemY - 2 * s);
        c.moveTo(-14 * s, hemY - 24 * s);
        c.lineTo(-18 * s, hemY - 2 * s);
        c.stroke();
      } else if (outfit.type === 'apron') {
        c.fillStyle = outfit.accent || '#2B5B44';
        c.fillRect(-18 * s, shoulderY + 30 * s, 36 * s, hemY - shoulderY - 28 * s);
        c.strokeStyle = strokeCol;
        c.lineWidth = 1.8 * s;
        c.strokeRect(-18 * s, shoulderY + 30 * s, 36 * s, hemY - shoulderY - 28 * s);
      } else if (outfit.type === 'jacket') {
        // Vertical zipper line
        c.strokeStyle = strokeCol;
        c.lineWidth = 2.2 * s;
        c.beginPath();
        c.moveTo(shX + 5 * s * facing, shoulderY + 2 * s);
        c.lineTo(5 * s * facing, hemY);
        c.stroke();
      }
    }

    // 4. NECK
    c.strokeStyle = fillBody;
    c.lineWidth = 13 * s;
    c.beginPath();
    c.moveTo(shX, shoulderY + 4 * s);
    c.lineTo(neckTopX, neckTopY);
    c.stroke();

    // 5. NEAR ARM (sleeve + mitt hand)
    const armStart = { x: shX - 4 * s * facing, y: shoulderY + 14 * s };
    let elbow = { x: armStart.x - 10 * s * facing, y: armStart.y + 46 * s };
    let hand = { x: armStart.x + 8 * s * facing, y: armStart.y + 84 * s };

    if (armPose === 'table') {
      elbow = { x: armStart.x - 14 * s * facing, y: armStart.y + 48 * s };
      hand = { x: armStart.x + 56 * s * facing, y: armStart.y + 54 * s };
    } else if (armPose === 'phone') {
      elbow = { x: armStart.x + 12 * s * facing, y: armStart.y + 42 * s };
      hand = { x: armStart.x + 52 * s * facing, y: armStart.y + 18 * s };
    } else if (armPose === 'raise') {
      elbow = { x: armStart.x + 24 * s * facing, y: armStart.y - 10 * s };
      hand = { x: armStart.x + 36 * s * facing, y: armStart.y - 52 * s };
    } else if (armPose === 'hips') {
      elbow = { x: armStart.x - 30 * s * facing, y: armStart.y + 38 * s };
      hand = { x: armStart.x - 2 * s * facing, y: armStart.y + 62 * s };
    } else if (armPose === 'reach') {
      elbow = { x: armStart.x + 32 * s * facing, y: armStart.y + 24 * s };
      hand = { x: armStart.x + 74 * s * facing, y: armStart.y + 32 * s };
    } else if (pose === 'walk') {
      const sw = Math.sin(walkPhase) * 26 * s;
      elbow = { x: armStart.x - sw * 0.5 * facing, y: armStart.y + 44 * s };
      hand = { x: armStart.x - sw * facing, y: armStart.y + 82 * s };
    }

    // Sleeve stroke
    c.strokeStyle = strokeCol;
    c.lineWidth = 22 * s;
    c.beginPath();
    c.moveTo(armStart.x, armStart.y);
    c.lineTo(elbow.x, elbow.y);
    c.lineTo(hand.x, hand.y);
    c.stroke();

    c.strokeStyle = fillOutfit;
    c.lineWidth = isRim ? 22 * s : 17.5 * s;
    c.beginPath();
    c.moveTo(armStart.x, armStart.y);
    c.lineTo(elbow.x, elbow.y);
    c.lineTo(hand.x, hand.y);
    c.stroke();

    // Rounded black mitt hand
    c.fillStyle = fillBody;
    c.beginPath();
    c.arc(hand.x + 4 * s * facing, hand.y, 10.5 * s, 0, Math.PI * 2);
    c.fill();

    // 6. HEAD & HAIR SILHOUETTE
    c.save();
    c.translate(headCX, headCY);
    c.rotate(headTilt);

    if (hair === 'bob') {
      c.fillStyle = fillBody;
      c.beginPath();
      c.arc(0, 0, headR * 1.06, Math.PI, 0);
      c.lineTo(headR * 1.04, headR * 0.72);
      c.quadraticCurveTo(0, headR * 0.92, -headR * 1.04, headR * 0.72);
      c.closePath();
      c.fill();
    } else if (hair === 'spiky') {
      c.fillStyle = fillBody;
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a0 = -Math.PI * 0.92 + (i / 8) * Math.PI * 1.1;
        const a1 = a0 + 0.16;
        c.lineTo(Math.cos(a0) * headR * 1.24, Math.sin(a0) * headR * 1.24);
        c.lineTo(Math.cos(a1) * headR * 0.95, Math.sin(a1) * headR * 0.95);
      }
      c.closePath();
      c.fill();
    } else if (hair === 'bun') {
      c.fillStyle = fillBody;
      c.beginPath();
      c.arc(-headR * 0.72 * facing, -headR * 0.62, headR * 0.36, 0, Math.PI * 2);
      c.fill();
    }

    // Main circular head
    if (isRim) {
      c.fillStyle = rimColor;
    } else {
      const grad = c.createRadialGradient(
        -lightDir * headR * 0.35, -headR * 0.15, headR * 0.1,
        0, 0, headR * 1.15
      );
      grad.addColorStop(0, PAL.bodyLift);
      grad.addColorStop(0.55, '#12141A');
      grad.addColorStop(1, '#090A0D');
      c.fillStyle = grad;
    }
    c.beginPath();
    c.arc(0, 0, headR, 0, Math.PI * 2);
    c.fill();

    // Hair accessory (only on main pass)
    if (!isRim && hair === 'clip') {
      c.strokeStyle = hairAccent;
      c.lineWidth = 5 * s;
      c.beginPath();
      c.moveTo(-headR * 0.32 * facing, -headR * 0.56);
      c.lineTo(-headR * 0.05 * facing, -headR * 0.68);
      c.stroke();
    }
    if (!isRim && hair === 'beanie') {
      c.fillStyle = hairAccent;
      c.beginPath();
      c.arc(0, -headR * 0.14, headR * 1.03, Math.PI * 1.08, -Math.PI * 0.08);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.fillRect(-headR * 1.02, -headR * 0.28, headR * 2.04, headR * 0.18);
    }

    // 7. PARAMETRIC WHITE FACE (main pass only)
    if (!isRim) {
      drawFace(c, { R: headR, facing, ...face, glasses });
    }

    c.restore(); // head
    c.restore();
  };

  // Composite with clean directional offset rim silhouette!
  // We draw Pass 1 (rimColor shifted toward key light) then Pass 2 (sharp character)
  const rOff = rimPx * Math.sqrt(s);
  ctx.save();
  ctx.translate(x, y);

  // Pass 1: Directional Rim Silhouette (using offscreen buffer if needed, or direct shifted draw)
  // Direct shifted draw works cleanly because Pass 2 covers the exact interior of Pass 1!
  ctx.save();
  ctx.translate(lightDir * rOff, -rOff * 0.18);
  drawBodyPass(ctx, true);
  ctx.restore();

  // Pass 2: Main Character
  drawBodyPass(ctx, false);

  // Pass 3: Diegetic Floating Status Badge above head
  if (badge && badge.scale > 0.01) {
    drawBadge(ctx, {
      x: headCX,
      y: headCY - headR * 1.65,
      s,
      ...badge,
    });
  }

  ctx.restore();

  // Return world anchor of head/badge for camera or thought-bubble targeting
  return {
    headX: x + headCX,
    headY: y + headCY,
    headR,
    badgeX: x + headCX,
    badgeY: y + headCY - headR * 1.65,
  };
}

function drawFace(ctx, { R, facing = 1, expr = 'neutral', blink = 0, talk = 0, lookY = 0, glasses = false }) {
  ctx.save();
  ctx.translate(R * 0.24 * facing, R * 0.06 + lookY * R * 0.12);
  ctx.strokeStyle = PAL.face;
  ctx.fillStyle = PAL.face;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ex1 = -R * 0.22 * facing; // inner/back eye
  const ex2 = R * 0.26 * facing;  // outer/front eye
  const ey = -R * 0.06;
  const open = clamp(1 - blink, 0, 1);

  // EYEBROWS
  const bw = R * 0.18;
  ctx.lineWidth = Math.max(2.2, R * 0.085);
  if (expr === 'tired' || expr === 'neutral') {
    const lift = expr === 'tired' ? -R * 0.30 : -R * 0.28;
    ctx.beginPath();
    ctx.moveTo(ex1 - bw, lift + R * 0.02);
    ctx.quadraticCurveTo(ex1, lift - R * 0.08, ex1 + bw, lift + R * 0.01);
    ctx.moveTo(ex2 - bw * 0.9, lift + R * 0.03);
    ctx.quadraticCurveTo(ex2, lift - R * 0.04, ex2 + bw * 0.9, lift + R * 0.04);
    ctx.stroke();
  } else if (expr === 'angry') {
    ctx.beginPath();
    ctx.moveTo(ex1 - bw * facing, -R * 0.34);
    ctx.lineTo(ex1 + bw * facing, -R * 0.22);
    ctx.moveTo(ex2 + bw * facing, -R * 0.34);
    ctx.lineTo(ex2 - bw * facing, -R * 0.22);
    ctx.stroke();
  } else if (expr === 'worried') {
    ctx.beginPath();
    ctx.moveTo(ex1 - bw * facing, -R * 0.24);
    ctx.lineTo(ex1 + bw * facing, -R * 0.36);
    ctx.moveTo(ex2 + bw * facing, -R * 0.24);
    ctx.lineTo(ex2 - bw * facing, -R * 0.36);
    ctx.stroke();
  } else if (expr === 'shock') {
    ctx.beginPath();
    ctx.arc(ex1, -R * 0.30, R * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex2, -R * 0.30, R * 0.15, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expr === 'smug') {
    ctx.beginPath();
    ctx.moveTo(ex1 - bw, -R * 0.24);
    ctx.lineTo(ex1 + bw, -R * 0.26);
    ctx.moveTo(ex2 - bw, -R * 0.32);
    ctx.quadraticCurveTo(ex2, -R * 0.40, ex2 + bw, -R * 0.30);
    ctx.stroke();
  }

  // EYES
  if (open < 0.15) {
    // Closed blink line
    ctx.lineWidth = Math.max(2, R * 0.075);
    ctx.beginPath();
    ctx.moveTo(ex1 - R * 0.12, ey); ctx.lineTo(ex1 + R * 0.12, ey);
    ctx.moveTo(ex2 - R * 0.11, ey); ctx.lineTo(ex2 + R * 0.11, ey);
    ctx.stroke();
  } else if (expr === 'happy') {
    ctx.lineWidth = Math.max(2.4, R * 0.09);
    for (const ex of [ex1, ex2]) {
      ctx.beginPath();
      ctx.arc(ex, ey + R * 0.04, R * 0.13, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  } else if (expr === 'shock') {
    for (const [ex, er] of [[ex1, R * 0.18], [ex2, R * 0.165]]) {
      ctx.fillStyle = PAL.face;
      ctx.beginPath();
      ctx.ellipse(ex, ey, er, er * open, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.body;
      ctx.beginPath();
      ctx.arc(ex + R * 0.02 * facing, ey, er * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expr === 'tired' || expr === 'angry' || expr === 'smug') {
    // Half-lidded crisp white semi-circles (signature ConChaser deadpan look!)
    ctx.fillStyle = PAL.face;
    for (const [ex, er] of [[ex1, R * 0.135], [ex2, R * 0.125]]) {
      ctx.beginPath();
      ctx.arc(ex, ey - R * 0.01, er, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Crisp expressive white dots / slight ovals
    ctx.fillStyle = PAL.face;
    for (const [ex, er] of [[ex1, R * 0.095], [ex2, R * 0.09]]) {
      ctx.beginPath();
      ctx.ellipse(ex, ey, er, er * 1.12 * open, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // GLASSES (optional white frames)
  if (glasses) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.8, R * 0.052);
    const gw = R * 0.30, gh = R * 0.22;
    ctx.strokeRect(ex1 - gw * 0.5, ey - gh * 0.5, gw, gh);
    ctx.strokeRect(ex2 - gw * 0.5, ey - gh * 0.5, gw, gh);
    ctx.beginPath();
    ctx.moveTo(ex1 + gw * 0.5 * facing, ey);
    ctx.lineTo(ex2 - gw * 0.5 * facing, ey);
    ctx.stroke();
  }

  // MOUTH
  const mx = R * 0.04 * facing;
  const my = glasses ? R * 0.36 : R * 0.30;
  ctx.strokeStyle = PAL.face;
  ctx.fillStyle = PAL.face;
  ctx.lineWidth = Math.max(2.2, R * 0.085);

  if (expr === 'shock') {
    ctx.beginPath();
    ctx.ellipse(mx, my + R * 0.04, R * 0.11, R * 0.15, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expr === 'happy') {
    ctx.beginPath();
    ctx.arc(mx, my - R * 0.06, R * 0.18, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else if (expr === 'worried') {
    ctx.beginPath();
    ctx.moveTo(mx - R * 0.16, my + R * 0.02);
    ctx.quadraticCurveTo(mx - R * 0.08, my - R * 0.06, mx, my + R * 0.02);
    ctx.quadraticCurveTo(mx + R * 0.08, my + R * 0.08, mx + R * 0.16, my);
    ctx.stroke();
  } else if (expr === 'angry') {
    ctx.beginPath();
    ctx.arc(mx, my + R * 0.14, R * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expr === 'smug') {
    ctx.beginPath();
    ctx.moveTo(mx - R * 0.14, my + R * 0.02);
    ctx.quadraticCurveTo(mx + R * 0.05, my + R * 0.05, mx + R * 0.18 * facing, my - R * 0.06);
    ctx.stroke();
  } else {
    // Neutral / tired flat bar (opens subtly if talking)
    if (talk > 0.15) {
      ctx.beginPath();
      ctx.ellipse(mx, my, R * 0.13, R * 0.06 * talk, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(mx - R * 0.13, my);
      ctx.lineTo(mx + R * 0.13, my);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawBadge(ctx, {
  x, y, s = 1,
  text = '82%',
  color = '#FFFFFF',
  bg = PAL.badgeBg,
  borderColor = PAL.badgeBorder,
  scale = 1,
  alert = 0,         // 0..1 red/amber urgency pulse
  icon = null,       // 'battery' | null
  pct = 0.82,
}) {
  ctx.save();
  ctx.translate(x, y);
  const sc = scale * (1 + alert * 0.06);
  ctx.scale(sc, sc);

  const fontSize = Math.round(22 * s);
  ctx.font = `700 ${fontSize}px Montserrat, sans-serif`;
  const tw = ctx.measureText(text).width;
  const iconW = icon === 'battery' ? 22 * s : 0;
  const padX = 14 * s;
  const w = Math.max(46 * s, tw + iconW + padX * 2 + (icon ? 6 * s : 0));
  const h = 36 * s;
  const r = h / 2;

  // Soft outer glow when alerting or low
  if (alert > 0.05) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 18 * s * alert;
    ctx.fillStyle = bg;
    roundRect(ctx, -w / 2, -h / 2, w, h, r);
    ctx.fill();
    ctx.restore();
  }

  // Pill body
  ctx.fillStyle = bg;
  ctx.strokeStyle = alert > 0.2 ? color : borderColor;
  ctx.lineWidth = Math.max(1.4, 2 * s);
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.fill();
  ctx.stroke();

  let cursorX = -w / 2 + padX;
  if (icon === 'battery') {
    const bw = 18 * s, bh = 11 * s;
    const by = -bh / 2;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6 * s;
    roundRect(ctx, cursorX, by, bw, bh, 2.5 * s);
    ctx.stroke();
    // Battery nub
    ctx.fillStyle = color;
    ctx.fillRect(cursorX + bw + 1 * s, -bh * 0.25, 2.2 * s, bh * 0.5);
    // Fill bar
    const fw = Math.max(1.5 * s, (bw - 4 * s) * clamp(pct, 0, 1));
    ctx.fillRect(cursorX + 2 * s, by + 2 * s, fw, bh - 4 * s);
    cursorX += iconW + 6 * s;
  }

  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, cursorX, 1 * s);

  ctx.restore();
}

/**
 * POV 5-fingered black silhouetted hand holding a glowing smartphone (Native Move #4).
 */
export function drawPovPhoneHand(ctx, { x, y, scale = 1, rimColor = PAL.rimWarm, timeStr = '8:17 PM', notifTitle = 'WORK CHAT', notifBody = 'Quick 5-min sync?' }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Phone body + subtle screen glow
  const pw = 170, ph = 310;
  const px = -pw / 2, py = -ph / 2;

  // Screen ambient glow
  const glow = ctx.createRadialGradient(0, -10, 20, 0, -10, 260);
  glow.addColorStop(0, 'rgba(220, 238, 255, 0.34)');
  glow.addColorStop(1, 'rgba(220, 238, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-260, -260, 520, 520);

  // Back thumb/palm rim + black silhouette
  const drawHandBase = (col, ox, oy) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = col;
    // Wrist & palm
    roundRect(ctx, -64, 96, 122, 240, 28);
    ctx.fill();
    // Left thumb gripping edge
    roundRect(ctx, -104, -12, 46, 84, 22);
    ctx.fill();
    ctx.restore();
  };

  drawHandBase(rimColor, -6, -2);
  drawHandBase(PAL.body, 0, 0);

  // Smartphone bezel & screen
  ctx.fillStyle = '#181C24';
  roundRect(ctx, px - 6, py - 6, pw + 12, ph + 12, 24);
  ctx.fill();
  ctx.fillStyle = '#EEF3FA';
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fill();

  // Top notch
  ctx.fillStyle = '#181C24';
  roundRect(ctx, -28, py + 8, 56, 12, 6);
  ctx.fill();

  // Clock on lockscreen
  ctx.fillStyle = '#1B2230';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 32px Montserrat, sans-serif';
  ctx.fillText(timeStr, 0, py + 64);

  // Notification card
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.12)';
  ctx.shadowBlur = 12;
  roundRect(ctx, px + 12, py + 104, pw - 24, 72, 12);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#D94B4B';
  ctx.font = '800 12px Montserrat, sans-serif';
  ctx.fillText(notifTitle, px + 24, py + 126);
  ctx.fillStyle = '#1F2633';
  ctx.font = '600 14px Montserrat, sans-serif';
  ctx.fillText(notifBody, px + 24, py + 150);

  // Four curled black fingers gripping right side of phone
  for (let i = 0; i < 4; i++) {
    const fy = py + 76 + i * 44;
    ctx.fillStyle = rimColor;
    roundRect(ctx, px + pw - 20, fy - 2, 42, 32, 15);
    ctx.fill();
    ctx.fillStyle = PAL.body;
    roundRect(ctx, px + pw - 16, fy, 42, 32, 15);
    ctx.fill();
  }

  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
