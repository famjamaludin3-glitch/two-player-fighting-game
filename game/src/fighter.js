// One fighter: its body, its state machine and the moves it can do.
// States: idle, walk, jump, crouch, block, attack, hitstun, ko.
// A swing runs windup -> active -> recover; the hitbox only exists
// during the active frames, and one swing can land a single time.
import { ARENA, BODY, CHARACTERS, FLOOR_Y, GRAVITY } from './config.js';

export function makeFighter(charId, x, facing) {
  const def = CHARACTERS[charId];
  const size = BODY[charId];
  return {
    charId, def, x, y: FLOOR_Y, vx: 0, vy: 0,
    facing, // 1 faces right, -1 faces left
    hp: 100, roundsWon: 0,
    state: 'idle', age: 0,
    move: null, // the move in progress, or null
    moveAge: 0, // frames since the move began
    landed: false, // this swing already connected
    ducking: false, guarding: false, airborne: false, ko: false,
    width: size.width, height: size.height, crouchHeight: size.crouchHeight,
    stunLeft: 0,
  };
}

export function fighterFront(f) {
  return f.x + (f.facing * f.width) / 2;
}

export function hurtbox(f) {
  const tall = f.ducking || f.state === 'crouch' ? f.crouchHeight : f.height;
  return { x: f.x - f.width / 2, y: f.y - tall, w: f.width, h: tall };
}

// The swing's hitbox on this frame, or null while the move is not live.
export function attackBox(f) {
  if (f.state !== 'attack' || !f.move) return null;
  const m = f.def.moves[f.move];
  if (f.moveAge < m.windup || f.moveAge >= m.windup + m.active) return null;
  const front = fighterFront(f);
  const big = f.move === 'talon' || f.move === 'slam';
  const top = f.y - m.height - (big ? 30 : 0);
  return {
    x: f.facing === 1 ? front : front - m.reach,
    y: top,
    w: m.reach,
    h: m.height + (big ? 30 : 0),
  };
}

function beginMove(f, name) {
  f.state = 'attack';
  f.age = 0;
  f.move = name;
  f.moveAge = 0;
  f.landed = false;
  f.vx = 0;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export { overlap as boxesOverlap };

// One fixed step of one fighter, against `foe` for facing and for the
// push-apart. Drops events the match layer consumes.
export function stepFighter(f, foe, pad, events) {
  f.age += 1;
  if (f.ko) return;

  // Turn to face the foe while grounded and free to act.
  if (!f.airborne && f.state !== 'attack' && f.state !== 'hitstun') {
    f.facing = foe.x >= f.x ? 1 : -1;
  }

  // Staggering: drift with the knockback, then recover.
  if (f.state === 'hitstun') {
    f.x += f.vx;
    f.vx *= 0.8;
    if (f.age >= f.stunLeft) {
      f.state = 'idle';
      f.age = 0;
      f.vx = 0;
    }
    return;
  }

  // Mid-swing: count the move forward, then release the fighter.
  if (f.state === 'attack') {
    f.moveAge += 1;
    const m = f.def.moves[f.move];
    if (f.airborne) f.x += f.vx;
    if (f.moveAge >= m.windup + m.active + m.recover) {
      f.state = f.airborne ? 'jump' : 'idle';
      f.age = 0;
      f.move = null;
    }
    return;
  }

  const dir = f.facing; // +1 when the foe stands to the right
  const retreating = (pad.left && dir === 1) || (pad.right && dir === -1);
  const advancing = (pad.right && dir === 1) || (pad.left && dir === -1);
  f.guarding = !f.airborne && (retreating || pad.block) && f.state !== 'jump';
  f.ducking = !f.airborne && pad.block && !retreating && f.state !== 'jump';

  // Start a swing. A kick from a crouch comes out low as a sweep.
  if (!f.airborne) {
    if (pad.jabPressed) { beginMove(f, 'jab'); return; }
    if (pad.kickPressed) {
      const low = f.ducking || pad.block;
      beginMove(f, low ? (f.charId === 'kala' ? 'sweep' : 'rake') : (f.charId === 'kala' ? 'slash' : 'charge'));
      return;
    }
    if (pad.heavyPressed) { beginMove(f, f.charId === 'kala' ? 'talon' : 'slam'); return; }
  } else if (pad.kickPressed && !f.move) {
    beginMove(f, f.charId === 'kala' ? 'dive' : 'slamAir');
    return;
  }

  // Leave the ground.
  if (pad.jumpPressed && !f.airborne) {
    f.airborne = true;
    f.vy = f.def.jumpV;
    f.state = 'jump';
    f.age = 0;
    events.push({ type: 'jump', f });
  }

  // On the ground: walk toward the foe at full speed, away at half.
  if (!f.airborne) {
    if (advancing && !f.guarding) {
      f.x += f.def.walk * dir;
      f.state = 'walk';
    } else if (retreating && !f.guarding) {
      f.x -= f.def.walk * 0.55 * dir;
      f.state = 'walk';
    } else if (f.guarding) {
      f.state = 'block';
    } else if (f.ducking) {
      f.state = 'crouch';
    } else {
      f.state = 'idle';
    }
  } else {
    if (pad.right) f.x += f.def.walk * 0.5;
    if (pad.left) f.x -= f.def.walk * 0.5;
  }

  // Gravity, and the landing.
  if (f.airborne) {
    f.vy += GRAVITY;
    f.y += f.vy;
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
      f.airborne = false;
      f.state = 'idle';
      f.age = 0;
      if (f.move === 'dive' || f.move === 'slamAir') f.move = null;
      events.push({ type: 'land', f });
    }
  }

  // Stay in the arena and out of the foe's body.
  f.x = Math.max(ARENA.left, Math.min(ARENA.right, f.x));
  const gap = (f.width + foe.width) / 2 - 4;
  if (!f.airborne && !foe.airborne && Math.abs(f.x - foe.x) < gap) {
    const shove = (gap - Math.abs(f.x - foe.x)) / 2;
    if (f.x < foe.x) f.x -= shove;
    else f.x += shove;
  }
}

// Settle a landed swing on the victim. Returns 'block' or 'hit'.
export function applyHit(attacker, victim, events) {
  const m = attacker.def.moves[attacker.move];
  const guard = victim.guarding && !victim.airborne && victim.facing === -attacker.facing;
  if (guard) {
    victim.hp = Math.max(1, victim.hp - 1); // a blocked hit only chips
    victim.x += attacker.facing * 4;
    events.push({ type: 'block', at: attackBox(attacker), by: attacker });
    return 'block';
  }
  victim.hp = Math.max(0, victim.hp - m.dmg);
  victim.state = 'hitstun';
  victim.age = 0;
  victim.stunLeft = m.stun;
  victim.move = null;
  victim.vx = attacker.facing * m.push;
  victim.guarding = false;
  victim.ducking = false;
  events.push({ type: 'hit', at: attackBox(attacker), by: attacker, move: attacker.move });
  if (victim.hp <= 0) {
    victim.ko = true;
    victim.state = 'ko';
    victim.age = 0;
    events.push({ type: 'ko', f: victim });
  }
  return 'hit';
}
