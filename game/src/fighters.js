// The two fighters as big vector figures, with a stance per state.
// Local coordinates face right; the caller mirrors with scale().
// Heights come from the fighter, so the tall heron and the wide
// boar stand differently.
import { FLOOR_Y, VISUAL_SCALE } from './config.js';

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function segment(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Stance numbers for a fighter this frame.
function stance(f) {
  const H = f.height;
  const bob = f.state === 'idle' ? Math.sin(f.age / 14) * 3 : 0;
  const s = {
    hip: -H / 2 + bob, tilt: 0, low: 0,
    fore: { x: 26, y: (-H * 2) / 3 }, rear: { x: -12, y: (-H * 32) / 50 },
    foreLeg: { x: 20, y: 0 }, rearLeg: { x: -18, y: 0 },
    crown: -H + bob, crownTilt: 0,
  };
  if (f.state === 'walk') {
    const swing = Math.sin(f.age / 5) * 15;
    s.foreLeg.x = swing;
    s.rearLeg.x = -swing;
    s.hip = (-H * 49) / 100;
  } else if (f.state === 'block') {
    s.fore = { x: 30, y: (-H * 72) / 100 };
    s.rear = { x: 26, y: (-H * 58) / 100 };
    s.tilt = -0.08;
    s.crown = (-H * 99) / 100;
    if (f.ducking) {
      s.hip = (-H * 34) / 100;
      s.crown = (-H * 68) / 100;
      s.foreLeg.x = 30;
      s.rearLeg.x = -26;
    }
  } else if (f.state === 'crouch' || f.ducking) {
    s.low = 1;
    s.hip = (-H * 3) / 10;
    s.crown = (-H * 66) / 100;
    s.foreLeg.x = 32;
    s.rearLeg.x = -28;
    s.fore = { x: 24, y: -H / 2 };
    s.rear = { x: -10, y: (-H * 48) / 100 };
  } else if (f.state === 'jump') {
    s.foreLeg = { x: 24, y: -H / 5 };
    s.rearLeg = { x: -16, y: (-H * 15) / 100 };
    s.fore = { x: 30, y: (-H * 4) / 5 };
    s.rear = { x: -18, y: (-H * 76) / 100 };
  } else if (f.state === 'hitstun') {
    s.tilt = -0.22;
    s.crownTilt = -0.3;
    s.fore = { x: -6, y: (-H * 78) / 100 };
    s.rear = { x: -24, y: (-H * 72) / 100 };
    s.foreLeg.x = 28;
    s.rearLeg.x = -12;
  } else if (f.state === 'attack' && f.move) {
    const m = f.def.moves[f.move];
    const t = Math.min(1, Math.max(0, (f.moveAge - m.windup + 1) / Math.max(1, m.active)));
    const ext = f.moveAge < m.windup ? (f.moveAge / m.windup) * 0.45 : 0.45 + t * 0.55;
    if (f.move === 'jab') {
      s.fore = { x: 18 + ext * 66, y: (-H * 68) / 100 };
      s.tilt = 0.12;
    } else if (f.move === 'slash' || f.move === 'charge') {
      s.foreLeg = { x: 16 + ext * 104, y: (-H * 38) / 100 };
      s.hip = (-H * 47) / 100;
      s.tilt = -0.06;
      s.rear = { x: -24, y: (-H * 66) / 100 };
    } else if (f.move === 'talon' || f.move === 'slam') {
      s.fore = { x: 22 + ext * 54, y: (-H * 98) / 100 - ext * 12 };
      s.tilt = 0.18;
      s.hip = (-H * 52) / 100;
    } else if (f.move === 'sweep' || f.move === 'rake') {
      s.low = 1;
      s.hip = (-H * 28) / 100;
      s.crown = (-H * 64) / 100;
      s.foreLeg = { x: 14 + ext * 116, y: (-H * 8) / 100 };
      s.rearLeg.x = -32;
    } else if (f.move === 'dive' || f.move === 'slamAir') {
      s.foreLeg = { x: 18 + ext * 90, y: (-H * 3) / 10 };
      s.rearLeg = { x: -18, y: (-H * 16) / 100 };
    }
  }
  return s;
}

function drawDown(ctx, f) {
  // Lying flat on the floor, face up.
  ctx.save();
  ctx.translate(f.x, FLOOR_Y - 4);
  ctx.scale(f.facing * 1.3, 1.3);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(10, 4, 92, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const c = f.def;
  ctx.fillStyle = c.dark;
  rrect(ctx, -78, -26, 156, 26, 12);
  ctx.fill();
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.arc(92, -14, 20, 0, Math.PI * 2);
  ctx.fill();
  if (f.charId === 'kala') {
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(104, -18);
    ctx.lineTo(128, -10);
    ctx.lineTo(104, -4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(84, -30);
    ctx.lineTo(96, -14);
    ctx.lineTo(84, -12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawCombatant(ctx, f) {
  if (f.state === 'ko') {
    drawDown(ctx, f);
    return;
  }

  const s = stance(f);
  const c = f.def;
  const girth = f.charId === 'gora' ? 1.45 : 1;
  const S = VISUAL_SCALE[f.charId]; // big on the 1280x720 frame
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'hitstun') ctx.translate(Math.sin(f.age * 2) * 2, 0);
  ctx.scale(f.facing * S, S);

  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 56 * girth, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kala's tail feathers, sweeping behind.
  if (f.charId === 'kala') {
    const wag = Math.sin(f.age / 9) * 7;
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    for (const off of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(-14, s.hip + 4);
      ctx.quadraticCurveTo(-52, s.hip + off + wag, -72, s.hip - 30 + off + wag);
      ctx.stroke();
    }
  }

  // Legs (rear first).
  const legColor = f.charId === 'gora' ? '#5e2410' : '#3c4a72';
  segment(ctx, -6, s.hip, s.rearLeg.x, s.rearLeg.y, 13 * girth, legColor);
  segment(ctx, 6, s.hip, s.foreLeg.x, s.foreLeg.y, 13 * girth, legColor);

  // Torso.
  ctx.save();
  ctx.translate(0, (s.hip + s.crown) / 2 + 10);
  ctx.rotate(s.tilt);
  ctx.fillStyle = c.color;
  rrect(ctx, -21 * girth, -52, 42 * girth, 104, 16);
  ctx.fill();
  // Belt / sash.
  ctx.fillStyle = c.dark;
  ctx.fillRect(-21 * girth, 24, 42 * girth, 10);
  ctx.fillStyle = c.accent;
  ctx.fillRect(-5, 24, 10, 10);
  // Gora's bristle ridge.
  if (f.charId === 'gora') {
    ctx.strokeStyle = '#3a1608';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 14, -50);
      ctx.lineTo(i * 14 + 4, -62);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Rear arm, then the head, then the fore arm (fore arm on top).
  segment(ctx, -8, s.hip - 52, s.rear.x, s.rear.y, 11 * girth, c.dark);
  // Head.
  ctx.save();
  ctx.translate(4, s.crown);
  ctx.rotate(s.crownTilt);
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(0, 0, f.charId === 'gora' ? 23 : 19, 0, Math.PI * 2);
  ctx.fill();
  if (f.charId === 'kala') {
    // Heron crest.
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const off of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(off, -14);
      ctx.lineTo(off - 4, -36);
      ctx.stroke();
    }
    // Long beak.
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(40, 2);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
  } else {
    // Boar snout and tusks.
    ctx.fillStyle = c.dark;
    rrect(ctx, 8, -2, 22, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(12, 12);
    ctx.lineTo(20, -6);
    ctx.lineTo(26, 10);
    ctx.closePath();
    ctx.fill();
    // Small ears.
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.moveTo(-14, -16);
    ctx.lineTo(-20, -32);
    ctx.lineTo(-6, -22);
    ctx.closePath();
    ctx.fill();
  }
  // Eye: determined, looking forward.
  ctx.fillStyle = '#140f0a';
  ctx.beginPath();
  ctx.arc(10, -4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  segment(ctx, 8, s.hip - 52, s.fore.x, s.fore.y, 11 * girth, c.color);
  // Bright tip on the striking limb.
  if (f.state === 'attack' && f.move) {
    const legMove = f.move === 'slash' || f.move === 'charge' || f.move === 'sweep' || f.move === 'rake' || f.move === 'dive' || f.move === 'slamAir';
    const tip = legMove ? s.foreLeg : s.fore;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
