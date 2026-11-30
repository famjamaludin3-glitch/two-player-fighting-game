// Fixed scenes behind ?shot=title|fight|ko|block, so every
// screenshot is deterministic. Each scene drives the real match
// loop with scripted pads, never by drawing fake pixels.
import { FLOOR_Y } from './config.js';
import { makeGame, startMatch, stepGame } from './game.js';

function pad(p1, p2) {
  return { p1, p2, start: false, rematch: false };
}
const idle = () => ({ left: false, right: false, jump: false, block: false, jumpPressed: false, jabPressed: false, kickPressed: false, heavyPressed: false });
const holding = (key) => ({ ...idle(), [key]: true });
const pressed = (key) => ({ ...idle(), [`${key}Pressed`]: true });

function run(game, frames, script) {
  for (let i = 0; i < frames; i += 1) {
    const s = script(i);
    stepGame(game, pad(s.p1, s.p2));
  }
  return game;
}

function titleScene() {
  return makeGame(7);
}

// Kala at max slash range: the wing fully extended, the spark at
// its tip, a visible gap between the fighters. Intro runs 85
// frames; Kala then walks 52 frames to close in, kicks at 138, and
// the slash lands at windup 10 — the run ends inside hitstop.
function fightScene() {
  const game = makeGame(7);
  startMatch(game);
  return run(game, 152, (i) => ({
    p1: i >= 86 && i < 138 ? holding('right') : i === 138 ? pressed('kick') : idle(),
    p2: idle(),
  }));
}

// Gora knocked flat, "K.O.!" over the ring.
function koScene() {
  const game = makeGame(7);
  startMatch(game);
  game.p2.hp = 8;
  return run(game, 152, (i) => ({
    p1: i >= 86 && i < 138 ? holding('right') : i === 138 ? pressed('kick') : idle(),
    p2: idle(),
  }));
}

// Kala's slash meets Gora's guard: the blue burst at the guard.
function blockScene() {
  const game = makeGame(7);
  startMatch(game);
  return run(game, 152, (i) => ({
    p1: i >= 86 && i < 138 ? holding('right') : i === 138 ? pressed('kick') : idle(),
    p2: holding('block'),
  }));
}

const SCENES = { title: titleScene, fight: fightScene, ko: koScene, block: blockScene };

export function stageShot(name) {
  const build = SCENES[name] || SCENES.title;
  return build();
}

export function shotGame(name) {
  return stageShot(name);
}
