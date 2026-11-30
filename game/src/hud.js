// The HUD: health bars, timer, round pips, the centre banner and
// the title / victory screens. Bold and big, so it reads at any size.
import { ROUNDS_TO_WIN, VIEW } from './config.js';

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// One health bar, draining from the inside toward the centre.
function vitalBar(ctx, f, x, mirror) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rrect(ctx, x, 28, 500, 34, 8);
  ctx.fill();
  const frac = Math.max(0, f.hp / 100);
  const w = 500 * frac;
  const grad = ctx.createLinearGradient(x, 0, x + 500, 0);
  if (mirror) {
    grad.addColorStop(0, '#ff4d2e');
    grad.addColorStop(1, '#ffb43a');
  } else {
    grad.addColorStop(0, '#ffb43a');
    grad.addColorStop(1, '#ff4d2e');
  }
  ctx.fillStyle = grad;
  if (mirror) rrect(ctx, x + 500 - w, 28, w, 34, 8);
  else rrect(ctx, x, 28, w, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#f2e6c8';
  ctx.lineWidth = 3;
  rrect(ctx, x, 28, 500, 34, 8);
  ctx.stroke();
  // Quarter ticks.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 125, 28);
    ctx.lineTo(x + i * 125, 62);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHud(ctx, game) {
  vitalBar(ctx, game.p1, 44, false);
  vitalBar(ctx, game.p2, 736, true);
  // Timer in the centre.
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.max(0, game.timer)), 640, 48);
  // Fighter names.
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('KALA — STORM HERON', 44, 92);
  ctx.textAlign = 'right';
  ctx.fillText('GORA — EMBER BOAR', 1236, 92);
  // Round pips.
  for (let i = 0; i < ROUNDS_TO_WIN; i += 1) {
    ctx.beginPath();
    ctx.arc(52 + i * 26, 116, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < game.wins1 ? '#ffd23f' : 'rgba(242,230,200,0.3)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1228 - i * 26, 116, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < game.wins2 ? '#ffd23f' : 'rgba(242,230,200,0.3)';
    ctx.fill();
  }
  // Centre banner.
  if (game.sign) {
    const big = game.sign === 'K.O.!' || game.sign === 'TIME UP!' || game.sign === 'FIGHT!';
    ctx.font = big ? '900 100px Georgia, serif' : '900 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillText(game.sign, 642, 322);
    ctx.fillStyle = game.sign === 'K.O.!' ? '#ff4d2e' : '#f2e6c8';
    ctx.fillText(game.sign, 640, 318);
  }
}

// Title screen: name, the two fighters, controls, tips.
const CONTROLS_1 = [
  ['A / D', 'move'], ['W', 'jump'], ['F', 'jab'],
  ['G', 'slash / sweep'], ['H', 'talon'], ['S', 'block / crouch'],
];
const CONTROLS_2 = [
  ['← / →', 'move'], ['↑', 'jump'], ['K', 'jab'],
  ['L', 'charge / rake'], [';', 'slam'], ['↓', 'block / crouch'],
];

export function drawTitleScreen(ctx, frame) {
  ctx.fillStyle = 'rgba(4,6,20,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Big title, storm gold.
  ctx.font = '900 132px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText('STORMBREAK', 644, 132);
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('STORMBREAK', 640, 128);
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillStyle = '#f2e6c8';
  ctx.fillText('KALA THE STORM HERON  vs  GORA THE EMBER BOAR', 640, 198);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText('Two players, one keyboard. First to 2 rounds. 99 seconds a round.', 640, 236);
  // Control panels.
  const panel = (cx, title, rows) => {
    ctx.fillStyle = 'rgba(10,16,40,0.85)';
    rrect(ctx, cx - 250, 268, 500, 268, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    rrect(ctx, cx - 250, 268, 500, 268, 14);
    ctx.stroke();
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(title, cx, 298);
    ctx.font = '21px Georgia, serif';
    ctx.fillStyle = '#f2e6c8';
    rows.forEach(([key, label], i) => {
      ctx.fillText(`${key} — ${label}`, cx, 332 + i * 32);
    });
  };
  panel(340, 'PLAYER 1 — KALA', CONTROLS_1);
  panel(940, 'PLAYER 2 — GORA', CONTROLS_2);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('Kala: long reach, fast. Gora: heavy hits, armoured. Block to stop chip damage.', 640, 568);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = frame % 60 < 40 ? '#ffffff' : '#9aa5c4';
  ctx.fillText('Press ENTER to fight', 640, 620);
}

export function drawWinnerScreen(ctx, game) {
  ctx.fillStyle = 'rgba(4,6,20,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = game.winner;
  ctx.font = '900 96px Georgia, serif';
  ctx.fillStyle = w ? w.def.accent : '#f2e6c8';
  ctx.fillText(w ? `${w.def.name.toUpperCase()} WINS!` : 'DRAW!', 640, 260);
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillStyle = '#f2e6c8';
  ctx.fillText(`${game.wins1} — ${game.wins2}`, 640, 340);
  ctx.font = '26px Georgia, serif';
  ctx.fillText('Press R for a rematch', 640, 420);
}
