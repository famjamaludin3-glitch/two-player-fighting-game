// The match: two fighters, a round timer, best-of-3 rounds, hitstop,
// and the phases title -> intro -> fight -> round end -> match end.
import { FLOOR_Y, ROUND_TIME, ROUNDS_TO_WIN } from './config.js';
import { applyHit, attackBox, boxesOverlap, hurtbox, makeFighter, stepFighter } from './fighter.js';
import { makeParticles } from './particles.js';
import { makeRandom } from './random.js';

export function makeGame(seed = 1) {
  const rng = makeRandom(seed);
  const game = {
    rng,
    screen: 'title', // title | fight
    phase: 'intro',  // intro | fight | roundEnd | matchEnd
    phaseFrame: 0,
    round: 1,
    timer: ROUND_TIME,
    timerFrame: 0,
    p1: makeFighter('kobar', 420, 1),
    p2: makeFighter('batu', 860, -1),
    particles: makeParticles(rng),
    hitstop: 0,
    shake: 0,
    banner: '',
    bannerFrame: 0,
    winner: null,   // match winner fighter or null
    roundWinner: null,
    events: [],
    sound: null,    // set by main.js; null in screenshot mode
  };
  return game;
}

function resetRound(game) {
  game.p1 = makeFighter('kobar', 420, 1);
  game.p2 = makeFighter('batu', 860, -1);
  game.p1.roundsWon = game.roundsWonP1;
  game.p2.roundsWon = game.roundsWonP2;
  game.timer = ROUND_TIME;
  game.timerFrame = 0;
  game.phase = 'intro';
  game.phaseFrame = 0;
  game.hitstop = 0;
  game.shake = 0;
  game.banner = `ROUND ${game.round}`;
  game.bannerFrame = 0;
  game.roundWinner = null;
  game.particles.clear();
}

export function startMatch(game) {
  game.screen = 'fight';
  game.round = 1;
  game.roundsWonP1 = 0;
  game.roundsWonP2 = 0;
  game.winner = null;
  resetRound(game);
}

function endRound(game, winner) {
  game.roundWinner = winner;
  game.phase = 'roundEnd';
  game.phaseFrame = 0;
  game.banner = winner ? 'K.O.!' : 'TIME UP!';
  game.bannerFrame = 0;
  if (winner === game.p1) game.roundsWonP1 += 1;
  if (winner === game.p2) game.roundsWonP2 += 1;
  game.p1.roundsWon = game.roundsWonP1;
  game.p2.roundsWon = game.roundsWonP2;
  if (game.sound) game.sound.ko();
  if (game.roundsWonP1 >= ROUNDS_TO_WIN || game.roundsWonP2 >= ROUNDS_TO_WIN) {
    game.winner = game.roundsWonP1 >= ROUNDS_TO_WIN ? game.p1 : game.p2;
    game.phase = 'matchEnd';
  }
}

// Resolve one attacker's swing against the other fighter.
function resolveHits(game, attacker, victim) {
  if (attacker.state !== 'attack' || !attacker.move || attacker.hasHit) return;
  const box = attackBox(attacker);
  if (!box) return;
  const hurt = hurtbox(victim);
  if (!boxesOverlap(box, hurt)) return;
  attacker.hasHit = true;
  const result = applyHit(attacker, victim, game.events);
  const m = attacker.def.moves[attacker.move];
  // The impact point: where the striking limb meets the victim's body,
  // in visual terms (the fighters draw 1.3x their logical hurtbox).
  const burstY = attacker.move === 'heavy' ? victim.y - 155
    : attacker.move === 'jab' ? victim.y - 130
    : box.y + box.h / 2;
  const burstX = attacker.move === 'heavy' || attacker.move === 'jab'
    ? victim.x - attacker.facing * 6
    : box.x + (attacker.facing === 1 ? box.w : 0);
  if (result === 'hit') {
    game.hitstop = m.hitstop;
    game.shake = attacker.move === 'heavy' ? 7 : 3;
    game.particles.burst(burstX, burstY, attacker.def.accent, attacker.move === 'heavy' ? 16 : 10);
    if (game.sound) game.sound.hit(attacker.move);
  } else {
    game.hitstop = 2;
    game.particles.burst(burstX, burstY, '#7dd3fc', 8);
    if (game.sound) game.sound.block();
  }
}

export function stepGame(game, input) {
  game.phaseFrame += 1;
  game.bannerFrame += 1;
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
    if (game.phaseFrame === 1) game.banner = `ROUND ${game.round}`;
    if (game.phaseFrame === 55) game.banner = 'FIGHT!';
    if (game.phaseFrame > 85) {
      game.phase = 'fight';
      game.phaseFrame = 0;
      game.banner = '';
    }
    return;
  }

  if (game.phase === 'roundEnd') {
    // Let the loser lie and the winner pose; then the next round.
    if (game.phaseFrame > 150) {
      if (game.winner) {
        game.phase = 'matchEnd';
        game.phaseFrame = 0;
      } else {
        game.round += 1;
        resetRound(game);
      }
    }
    return;
  }

  // Phase: fight.
  game.timerFrame += 1;
  if (game.timerFrame >= 60) {
    game.timerFrame = 0;
    game.timer -= 1;
    if (game.timer <= 0) {
      game.timer = 0;
      const winner = game.p1.hp === game.p2.hp ? null : game.p1.hp > game.p2.hp ? game.p1 : game.p2;
      endRound(game, winner);
      return;
    }
  }

  // Hitstop freezes both fighters for a few frames: the punch lands.
  if (game.hitstop > 0) {
    game.hitstop -= 1;
    return;
  }
  if (game.shake > 0) game.shake -= 0.5;

  game.events.length = 0;
  stepFighter(game.p1, game.p2, input.p1, game.events);
  stepFighter(game.p2, game.p1, input.p2, game.events);
  resolveHits(game, game.p1, game.p2);
  resolveHits(game, game.p2, game.p1);

  // A KO ends the round at once.
  if (game.p1.ko || game.p2.ko) {
    endRound(game, game.p1.ko ? game.p2 : game.p1);
    return;
  }

  // Dust when a fighter lands or dashes off.
  for (const e of game.events) {
    if (e.type === 'land') game.particles.dust(e.f.x, FLOOR_Y);
    if (e.type === 'jump') game.particles.dust(e.f.x, FLOOR_Y);
  }
}
