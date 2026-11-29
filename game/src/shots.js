// Deterministic screenshot scenes behind ?shot=title|fight|ko|block.
// Each one plays the real rules forward from a fresh game with scripted
// inputs, so the frame is what a short real game looks like and the same
// seed always gives the same frame. No state is set by hand.
import { makeGame, startMatch, stepGame } from './game.js';
import { makeInput } from './input.js';

const input = makeInput();
const IDLE = () => input.script({}, {});

function distance(game) {
  return Math.abs(game.p1.x - game.p2.x);
}

// Walk P1 up to P2 and throw the heavy uppercut; stop the frame it
// lands, while hitstop holds the impact and the spark is on screen.
function fightScene(game) {
  let attacked = false;
  for (let frame = 0; frame < 400; frame += 1) {
    let pad;
    if (game.phase === 'intro') {
      pad = IDLE();
    } else if (!attacked && distance(game) > 125) {
      pad = input.script({ right: true }, {});
    } else if (!attacked) {
      pad = input.script({ heavy: true }, {});
      attacked = true;
    } else {
      pad = IDLE();
    }
    stepGame(game, pad);
    if (attacked && game.hitstop > 0) return { game, frame };
  }
  return { game, frame: 0 };
}

// Same approach, but P2 holds block: the kick lands on guard and the
// blue block spark shows instead of damage.
function blockScene(game) {
  let kicked = false;
  for (let frame = 0; frame < 400; frame += 1) {
    let pad;
    if (game.phase === 'intro') {
      pad = input.script({}, { block: true });
    } else if (!kicked && distance(game) > 118) {
      pad = input.script({ right: true }, { block: true });
    } else if (!kicked) {
      pad = input.script({ kick: true }, { block: true });
      kicked = true;
    } else {
      pad = input.script({}, { block: true });
    }
    stepGame(game, pad);
    if (kicked && game.hitstop > 0) return { game, frame };
  }
  return { game, frame: 0 };
}

// P1 fights a passive P2 until the round ends in a KO, then holds the
// frame while the K.O. banner is up and the loser is on the floor.
function koScene(game) {
  let attackCooldown = 0;
  for (let frame = 0; frame < 3600; frame += 1) {
    let pad = IDLE();
    if (game.phase === 'fight') {
      attackCooldown -= 1;
      const d = distance(game);
      if (attackCooldown <= 0 && d <= 120) {
        // Heavy when the foe is reeling, kick otherwise; both have the
        // reach to land from here.
        pad = input.script({ heavy: game.p2.state === 'hitstun' }, { });
        if (!game.p2.state || game.p2.state !== 'hitstun') pad = input.script({ kick: true }, {});
        attackCooldown = 30;
      } else if (d > 120) {
        pad = input.script({ right: true }, {});
      }
    }
    stepGame(game, pad);
    if (game.phase === 'roundEnd' && game.banner === 'K.O.!') {
      // Let the banner settle and the loser fall, then freeze the frame.
      for (let i = 0; i < 45; i += 1) stepGame(game, IDLE());
      return { game, frame };
    }
  }
  return { game, frame: 0 };
}

export function stageShot(name, seed = 1) {
  const game = makeGame(seed);
  if (name === 'title') {
    return { game, frame: 40 };
  }
  startMatch(game);
  if (name === 'block') return blockScene(game);
  if (name === 'ko') return koScene(game);
  return fightScene(game);
}
