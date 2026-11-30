// The match: two fighters, a round clock, best-of-3 rounds, hitstop,
// and the flow title -> intro -> fight -> round end -> match end.
import { FLOOR_Y, ROUND_TIME, ROUNDS_TO_WIN, VISUAL_SCALE } from './config.js';
import { applyHit, attackBox, boxesOverlap, hurtbox, makeFighter, stepFighter } from './fighter.js';
import { makeParticles } from './particles.js';
import { makeRandom } from './random.js';

export function makeGame(seed = 1) {
  const rng = makeRandom(seed);
  return {
    rng,
    screen: 'title', // title | fight
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseAge: 0,
    round: 1,
    timer: ROUND_TIME,
    clockTick: 0,
    p1: makeFighter('kala', 430, 1),
    p2: makeFighter('gora', 850, -1),
    particles: makeParticles(rng),
    freeze: 0, // hitstop frames left
    tremor: 0, // screen shake left
    sign: '',
    signAge: 0,
    winner: null, // match winner fighter or null
    roundVictor: null,
    wins1: 0,
    wins2: 0,
    events: [],
    sound: null, // set by main.js; null in screenshot mode
  };
}

function freshRound(game) {
  game.p1 = makeFighter('kala', 430, 1);
  game.p2 = makeFighter('gora', 850, -1);
  game.p1.roundsWon = game.wins1;
  game.p2.roundsWon = game.wins2;
  game.timer = ROUND_TIME;
  game.clockTick = 0;
  game.phase = 'intro';
  game.phaseAge = 0;
  game.freeze = 0;
  game.tremor = 0;
  game.sign = `ROUND ${game.round}`;
  game.signAge = 0;
  game.roundVictor = null;
  game.particles.clear();
}

export function startMatch(game) {
  game.screen = 'fight';
  game.round = 1;
  game.wins1 = 0;
  game.wins2 = 0;
  game.winner = null;
  freshRound(game);
}

function closeRound(game, victor) {
  game.roundVictor = victor;
  game.phase = 'roundEnd';
  game.phaseAge = 0;
  game.sign = victor ? 'K.O.!' : 'TIME UP!';
  game.signAge = 0;
  if (victor === game.p1) game.wins1 += 1;
  if (victor === game.p2) game.wins2 += 1;
  game.p1.roundsWon = game.wins1;
  game.p2.roundsWon = game.wins2;
  if (game.sound) game.sound.ko();
  if (game.wins1 >= ROUNDS_TO_WIN || game.wins2 >= ROUNDS_TO_WIN) {
    game.winner = game.wins1 >= ROUNDS_TO_WIN ? game.p1 : game.p2;
    game.phase = 'matchEnd';
  }
}

// How high each move's limb strikes, as a share of the attacker's
// height in drawn (visual) units.
const HIT_HEIGHT = {
  jab: 0.68, slash: 0.38, charge: 0.38, talon: 0.85, slam: 0.85,
  sweep: 0.08, rake: 0.08, dive: 0.3, slamAir: 0.3,
};

// Where a spark bursts: at the visual limb, where the striking arm
// or leg meets the victim's body. The limb is drawn VISUAL_SCALE
// times its logical height, so the burst uses the visual height,
// never the logical hitbox. A blocked hit sparks at the victim's
// guard instead — in front of the chest, where the arms are — so
// the block reads at a glance.
function sparkAt(game, attacker, victim, result) {
  const sAtt = VISUAL_SCALE[attacker.charId];
  const sVic = VISUAL_SCALE[victim.charId];
  if (result === 'block') {
    return { x: victim.x - attacker.facing * 30 * sVic, y: victim.y - 0.72 * victim.height * sVic, big: false };
  }
  const heavy = attacker.move === 'talon' || attacker.move === 'slam';
  const share = HIT_HEIGHT[attacker.move] ?? 0.4;
  return {
    x: heavy ? victim.x - attacker.facing * 6 : victim.x - attacker.facing * (victim.width / 2),
    y: attacker.y - share * attacker.height * sAtt,
    big: heavy,
  };
}

// Settle one attacker's swing against the other fighter.
function settleBlow(game, attacker, victim) {
  if (attacker.state !== 'attack' || !attacker.move || attacker.landed) return;
  const box = attackBox(attacker);
  if (!box) return;
  if (!boxesOverlap(box, hurtbox(victim))) return;
  attacker.landed = true;
  const result = applyHit(attacker, victim, game.events);
  const m = attacker.def.moves[attacker.move];
  const pt = sparkAt(game, attacker, victim, result);
  if (result === 'hit') {
    game.freeze = m.freeze;
    game.tremor = pt.big ? 8 : 3;
    game.particles.burst(pt.x, pt.y, attacker.def.accent, pt.big ? 18 : 11);
    if (game.sound) game.sound.hit(attacker.move);
  } else {
    game.freeze = 2;
    game.particles.burst(pt.x, pt.y, '#bfe9ff', 9);
    if (game.sound) game.sound.block();
  }
}

export function stepGame(game, input) {
  game.phaseAge += 1;
  game.signAge += 1;
  game.particles.step();

  if (game.screen === 'title') {
    if (input.start) startMatch(game);
    return;
  }

  if (game.phase === 'matchEnd') {
    if (input.rematch || input.start) startMatch(game);
    return;
  }

  if (game.phase === 'intro') {
    if (game.phaseAge === 1) game.sign = `ROUND ${game.round}`;
    if (game.phaseAge === 55) game.sign = 'FIGHT!';
    if (game.phaseAge > 85) {
      game.phase = 'fight';
      game.phaseAge = 0;
      game.sign = '';
    }
    return;
  }

  if (game.phase === 'roundEnd') {
    // Let the loser lie and the winner pose, then the next round.
    if (game.phaseAge > 150) {
      if (game.winner) {
        game.phase = 'matchEnd';
        game.phaseAge = 0;
      } else {
        game.round += 1;
        freshRound(game);
      }
    }
    return;
  }

  // Phase: fight. Tick the clock down once a second.
  game.clockTick += 1;
  if (game.clockTick >= 60) {
    game.clockTick = 0;
    game.timer -= 1;
    if (game.timer <= 0) {
      game.timer = 0;
      const victor = game.p1.hp === game.p2.hp ? null : game.p1.hp > game.p2.hp ? game.p1 : game.p2;
      closeRound(game, victor);
      return;
    }
  }

  // Hitstop freezes both fighters for a few frames: the blow lands.
  if (game.freeze > 0) {
    game.freeze -= 1;
    return;
  }
  if (game.tremor > 0) game.tremor -= 0.5;

  game.events.length = 0;
  stepFighter(game.p1, game.p2, input.p1, game.events);
  stepFighter(game.p2, game.p1, input.p2, game.events);
  settleBlow(game, game.p1, game.p2);
  settleBlow(game, game.p2, game.p1);

  // A KO ends the round at once.
  if (game.p1.ko || game.p2.ko) {
    closeRound(game, game.p1.ko ? game.p2 : game.p1);
    return;
  }

  // Dust when a fighter lands or jumps off.
  for (const e of game.events) {
    if (e.type === 'land') game.particles.dust(e.f.x, FLOOR_Y);
    if (e.type === 'jump') game.particles.dust(e.f.x, FLOOR_Y);
  }
}
