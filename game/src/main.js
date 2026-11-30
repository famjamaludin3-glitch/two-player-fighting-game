// The boot: size the canvas to the window, run the 60 fps loop,
// and show a staged scene when ?shot= is in the URL.
import { VIEW } from './config.js';
import { makeGame, stepGame } from './game.js';
import { makeInput } from './input.js';
import { drawGame } from './render.js';
import { makeSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const game = shot ? stageShot(shot) : makeGame((Date.now() % 2147483647) || 1);
game.sound = makeSound();
const input = makeInput();
input.attach(canvas);
let frame = 0;

function loop() {
  if (!shot) stepGame(game, input.read());
  drawGame(ctx, game, frame);
  frame += 1;
  requestAnimationFrame(loop);
}
loop();
