// The boot: find the canvas, size it to the window, and run the loop.
// With ?shot=title|fight|ko|block in the address the page draws one
// screenshot scene instead and stops; without it, it plays.
import { VIEW } from './config.js';
import { makeSound } from './audio.js';
import { makeGame, stepGame } from './game.js';
import { makeInput } from './input.js';
import { makeRandom } from './random.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

if (shot === 'title' || shot === 'fight' || shot === 'ko' || shot === 'block') {
  const { game, frame } = stageShot(shot, seed);
  drawGame(ctx, game, frame);
  status.textContent = `Ember Clash, ${shot} scene.`;
} else {
  const input = makeInput();
  input.attach(canvas);
  const sound = makeSound();
  const game = makeGame(makeRandom((Date.now() % 2147483647) + 1));
  game.sound = sound;
  let last = performance.now();
  let acc = 0;
  let frame = 0;
  let announced = '';

  function frameStep(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= 1 / 60) {
      stepGame(game, input.read());
      acc -= 1 / 60;
      frame += 1;
    }
    drawGame(ctx, game, frame);
    const line = game.screen === 'title'
      ? 'Ember Clash. Press Enter to fight.'
      : game.phase === 'matchEnd'
        ? `${game.winner.def.name} wins the match. Press R to rematch.`
        : game.phase === 'roundEnd'
          ? `${game.roundWinner ? game.roundWinner.def.name : 'Draw'} takes round ${game.round}.`
          : `Round ${game.round} — ${game.p1.def.name} ${game.p1.hp} vs ${game.p2.hp} ${game.p2.def.name} — ${game.timer}s left.`;
    if (line !== announced) {
      status.textContent = line;
      announced = line;
    }
    requestAnimationFrame(frameStep);
  }

  canvas.addEventListener('pointerdown', () => sound.unlock());
  window.addEventListener('keydown', () => sound.unlock(), { once: true });
  requestAnimationFrame(frameStep);
}
