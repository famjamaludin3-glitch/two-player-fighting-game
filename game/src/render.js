// Everything the eye sees: the sunset dojo stage, the two fighters drawn
// as vector figures with a pose per state, hit sparks, and the HUD.
// The stage stays muted so the fighters always read first.
import { BODY, FLOOR_Y, VIEW } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawStage(ctx, frame) {
  // Sunset sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#2b1a4d');
  sky.addColorStop(0.45, '#7a2d5e');
  sky.addColorStop(0.72, '#e2603f');
  sky.addColorStop(1, '#f7a94b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low sun.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 470, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ctx.beginPath();
  ctx.arc(640, 470, 130, 0, Math.PI * 2);
  ctx.fill();
  // Far mountains.
  ctx.fillStyle = '#4a2350';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 380);
  ctx.lineTo(340, 500);
  ctx.lineTo(520, 400);
  ctx.lineTo(700, 520);
  ctx.lineTo(900, 390);
  ctx.lineTo(1080, 510);
  ctx.lineTo(1280, 420);
  ctx.lineTo(1280, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();
  // Dojo gate silhouette, centred and dark so it never fights the sprites.
  ctx.fillStyle = '#33182e';
  ctx.fillRect(520, 300, 240, 16);
  ctx.fillRect(540, 316, 200, 10);
  ctx.fillRect(556, 326, 18, 180);
  ctx.fillRect(706, 326, 18, 180);
  ctx.fillRect(500, 286, 280, 12);
  // Paper lanterns, gently swaying.
  const sway = Math.sin(frame / 45) * 4;
  for (const lx of [440, 840]) {
    ctx.strokeStyle = '#33182e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 330);
    ctx.lineTo(lx + sway, 360);
    ctx.stroke();
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.ellipse(lx + sway, 382, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(lx + sway - 16, 376, 32, 4);
    ctx.fillRect(lx + sway - 16, 388, 32, 4);
  }
  // Wooden floor.
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.fillStyle = '#7d4f2e';
  ctx.fillRect(0, FLOOR_Y, VIEW.width, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 10);
    ctx.lineTo(x - 30, VIEW.height);
    ctx.stroke();
  }
  // Centre mark.
  ctx.fillStyle = 'rgba(255, 210, 63, 0.7)';
  ctx.beginPath();
  ctx.ellipse(640, FLOOR_Y + 46, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Pose numbers for a fighter this frame. All local coords face right;
// the caller mirrors with scale(facing, 1).
function pose(f) {
  const bob = f.state === 'idle' ? Math.sin(f.stateFrame / 14) * 3 : 0;
  const p = {
    hipY: -84 + bob, lean: 0, crouch: 0,
    armF: { x: 30, y: -128 }, armB: { x: -14, y: -126 },
    legF: { x: 22, y: 0 }, legB: { x: -20, y: 0 },
    headY: -168 + bob, headTilt: 0,
  };
  if (f.state === 'walk') {
    const s = Math.sin(f.stateFrame / 5) * 16;
    p.legF.x = s;
    p.legB.x = -s;
    p.hipY = -82;
  } else if (f.state === 'block') {
    p.armF = { x: 34, y: -138 };
    p.armB = { x: 30, y: -112 };
    p.lean = -0.08;
    p.headY = -166;
    if (f.crouching) {
      p.hipY = -58;
      p.headY = -124;
      p.legF.x = 32;
      p.legB.x = -28;
    }
  } else if (f.state === 'crouch' || f.crouching) {
    p.crouch = 1;
    p.hipY = -52;
    p.headY = -118;
    p.legF.x = 34;
    p.legB.x = -30;
    p.armF = { x: 26, y: -92 };
    p.armB = { x: -10, y: -90 };
  } else if (f.state === 'jump') {
    p.legF = { x: 26, y: -34 };
    p.legB = { x: -18, y: -26 };
    p.armF = { x: 34, y: -150 };
    p.armB = { x: -20, y: -146 };
  } else if (f.state === 'hitstun') {
    p.lean = -0.22;
    p.headTilt = -0.3;
    p.armF = { x: -6, y: -150 };
    p.armB = { x: -26, y: -140 };
    p.legF.x = 30;
    p.legB.x = -14;
  } else if (f.state === 'attack' && f.move) {
    const m = f.def.moves[f.move];
    const t = Math.min(1, Math.max(0, (f.moveFrame - m.startup + 1) / Math.max(1, m.active)));
    const ext = f.moveFrame < m.startup ? (f.moveFrame / m.startup) * 0.45 : 0.45 + t * 0.55;
    if (f.move === 'jab') {
      p.armF = { x: 20 + ext * 62, y: -132 };
      p.lean = 0.12;
    } else if (f.move === 'kick') {
      p.legF = { x: 18 + ext * 96, y: -72 };
      p.hipY = -80;
      p.lean = -0.06;
      p.armB = { x: -26, y: -130 };
    } else if (f.move === 'heavy') {
      p.armF = { x: 26 + ext * 52, y: -196 - ext * 10 };
      p.lean = 0.18;
      p.hipY = -88;
    } else if (f.move === 'sweep') {
      p.crouch = 1;
      p.hipY = -50;
      p.headY = -116;
      p.legF = { x: 16 + ext * 110, y: -14 };
      p.legB.x = -34;
    } else if (f.move === 'airkick') {
      p.legF = { x: 20 + ext * 84, y: -58 };
      p.legB = { x: -20, y: -30 };
    }
  }
  return p;
}

function drawFighter(ctx, f) {
  if (f.state === 'ko') {
    // Lying flat on the floor, face up.
    ctx.save();
    ctx.translate(f.x, FLOOR_Y - 4);
    ctx.scale(f.facing * 1.3, 1.3);
    ctx.rotate(0);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(10, 4, 86, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    const c = f.def;
    ctx.fillStyle = c.dark;
    rr(ctx, -70, -26, 140, 26, 12);
    ctx.fill();
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(84, -14, 20, 0, Math.PI * 2);
    ctx.fill();
    if (f.charId === 'kobar') {
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.moveTo(70, -28);
      ctx.lineTo(78, -48);
      ctx.lineTo(88, -28);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const p = pose(f);
  const c = f.def;
  const wide = f.charId === 'batu' ? 1.35 : 1;
  const S = 1.3; // visual scale: the fighters read big on the 1280x720 frame
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'hitstun') ctx.translate(Math.sin(f.stateFrame * 2) * 2, 0);
  ctx.scale(f.facing * S, S);

  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 52 * wide, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kobar's tail, swaying behind.
  if (f.charId === 'kobar') {
    const wag = Math.sin(f.stateFrame / 9) * 8;
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, p.hipY + 6);
    ctx.quadraticCurveTo(-52, p.hipY + 4 + wag, -64, p.hipY - 26 + wag);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-56, p.hipY - 14 + wag);
    ctx.lineTo(-64, p.hipY - 26 + wag);
    ctx.stroke();
  }

  // Legs (back first).
  const legColor = f.charId === 'batu' ? '#3d6b66' : '#7a2e00';
  limb(ctx, -6, p.hipY, p.legB.x, p.legB.y, 13 * wide, legColor);
  limb(ctx, 6, p.hipY, p.legF.x, p.legF.y, 13 * wide, legColor);

  // Torso.
  ctx.save();
  ctx.translate(0, (p.hipY + p.headY) / 2 + 8);
  ctx.rotate(p.lean);
  ctx.fillStyle = c.color;
  rr(ctx, -19 * wide, -46, 38 * wide, 92, 14);
  ctx.fill();
  // Belt / sash.
  ctx.fillStyle = c.dark;
  ctx.fillRect(-19 * wide, 22, 38 * wide, 10);
  ctx.fillStyle = c.accent;
  ctx.fillRect(-5, 22, 10, 10);
  // Batu's stone shoulder plates.
  if (f.charId === 'batu') {
    ctx.fillStyle = '#5b8a84';
    ctx.beginPath();
    ctx.arc(-20, -38, 14, 0, Math.PI * 2);
    ctx.arc(20, -38, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Back arm, then head, then front arm (front arm on top).
  limb(ctx, -8, p.hipY - 46, p.armB.x, p.armB.y, 11 * wide, c.dark);
  // Head.
  ctx.save();
  ctx.translate(4, p.headY);
  ctx.rotate(p.headTilt);
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  if (f.charId === 'kobar') {
    // Fox ears.
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(-18, -38);
    ctx.lineTo(-2, -20);
    ctx.closePath();
    ctx.moveTo(12, -14);
    ctx.lineTo(18, -40);
    ctx.lineTo(24, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(-13, -16);
    ctx.lineTo(-16, -30);
    ctx.lineTo(-6, -20);
    ctx.closePath();
    ctx.fill();
    // Snout.
    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(28, 6);
    ctx.lineTo(8, 12);
    ctx.closePath();
    ctx.fill();
  } else {
    // Stone brow and jaw.
    ctx.fillStyle = '#5b8a84';
    ctx.fillRect(-16, -18, 34, 8);
    ctx.fillRect(-12, 12, 26, 8);
  }
  // Eye: determined, looking forward.
  ctx.fillStyle = '#1c0f0a';
  ctx.beginPath();
  ctx.arc(10, -4, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  limb(ctx, 8, p.hipY - 46, p.armF.x, p.armF.y, 11 * wide, c.color);
  // Fist / foot accent on the striking limb.
  if (f.state === 'attack' && f.move) {
    const tip = f.move === 'kick' || f.move === 'sweep' || f.move === 'airkick' ? p.legF : p.armF;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function healthBar(ctx, x, y, w, f, alignRight) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x - 3, y - 3, w + 6, 26, 6);
  ctx.fill();
  const frac = Math.max(0, f.hp / 100);
  const innerX = alignRight ? x + w * (1 - frac) : x;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, f.def.color);
  grad.addColorStop(1, f.def.accent);
  ctx.fillStyle = grad;
  rr(ctx, innerX, y, w * frac, 20, 4);
  ctx.fill();
  // Low-health pulse.
  if (f.hp <= 25 && f.hp > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.2 * Math.sin(Date.now() / 120)})`;
    rr(ctx, innerX, y, w * frac, 20, 4);
    ctx.fill();
  }
}

function drawHUD(ctx, game) {
  const { p1, p2 } = game;
  healthBar(ctx, 40, 26, 480, p1, false);
  healthBar(ctx, 760, 26, 480, p2, true);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(p1.def.name, 40, 84);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name, 1240, 84);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.textAlign = 'left';
  ctx.fillText(p1.def.title, 40, 106);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.title, 1240, 106);
  // Round pips.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(56 + i * 26, 126, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1224 - i * 26, 126, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(640, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = game.timer <= 10 ? '#ff5a3c' : '#fff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(game.timer), 640, 64);
  // Banner (ROUND 1, FIGHT!, K.O.!).
  if (game.banner) {
    const a = game.bannerFrame < 8 ? game.bannerFrame / 8 : game.bannerFrame > 90 ? Math.max(0, 1 - (game.bannerFrame - 90) / 12) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = game.banner === 'K.O.!' ? '#ff3b30' : '#ffd23f';
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18;
    ctx.fillText(game.banner, 640, 330);
    ctx.restore();
  }
}

function drawTitle(ctx, frame) {
  ctx.fillStyle = 'rgba(20, 8, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 110px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 24;
  ctx.fillText('EMBER CLASH', 640, 190);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('KOBAR the Ember Fox  vs  BATU the Stone Guardian', 640, 240);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Best of 3 rounds · 99 seconds · First to 2 round wins takes the match', 640, 278);
  // Controls.
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('PLAYER 1 — KOBAR', 340, 350);
  ctx.fillText('PLAYER 2 — BATU', 940, 350);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  const p1 = ['A / D — move', 'W — jump', 'S — block / crouch', 'F — jab (fast, short)', 'G — kick (mid reach)', 'H — heavy uppercut (anti-air)'];
  const p2 = ['← / → — move', '↑ — jump', '↓ — block / crouch', 'K — jab (fast, short)', 'L — kick (mid reach)', '; — heavy uppercut (anti-air)'];
  p1.forEach((line, i) => ctx.fillText(line, 340, 384 + i * 30));
  p2.forEach((line, i) => ctx.fillText(line, 940, 384 + i * 30));
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#9be8d8';
  ctx.fillText('Hold away from your foe to block · Crouch + kick sweeps low · A whiffed heavy can be punished', 640, 600);
  const pulse = 0.6 + 0.4 * Math.sin(frame / 18);
  ctx.fillStyle = `rgba(255,255,255,${pulse})`;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to fight', 640, 660);
}

function drawMatchEnd(ctx, game) {
  ctx.fillStyle = 'rgba(20, 8, 30, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(`${game.winner.def.name} WINS!`, 640, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '30px system-ui, sans-serif';
  ctx.fillText(`${game.winner.def.title} takes the match ${Math.max(game.p1.roundsWon, game.p2.roundsWon)} – ${Math.min(game.p1.roundsWon, game.p2.roundsWon)}`, 640, 360);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#9be8d8';
  ctx.fillText('Press R to rematch', 640, 430);
}

export function drawGame(ctx, game, frame = 0) {
  ctx.save();
  if (game.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawStage(ctx, frame);
  if (game.screen === 'title') {
    // Title screen shows both fighters posing on the stage.
    drawFighter(ctx, { ...game.p1, state: 'idle', stateFrame: frame, x: 480, y: FLOOR_Y, facing: 1 });
    drawFighter(ctx, { ...game.p2, state: 'idle', stateFrame: frame, x: 800, y: FLOOR_Y, facing: -1 });
    drawTitle(ctx, frame);
  } else {
    drawFighter(ctx, game.p1);
    drawFighter(ctx, game.p2);
    game.particles.draw(ctx);
    drawHUD(ctx, game);
    if (game.phase === 'matchEnd' && game.winner) drawMatchEnd(ctx, game);
    if (game.phase === 'roundEnd' && !game.winner && game.roundWinner) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText(`${game.roundWinner.def.name} takes round ${game.round}`, 640, 430);
    }
  }
  ctx.restore();
  void BODY;
}
