// One fighter: its body, its state machine and the moves it can do.
// States: idle, walk, jump, crouch, block, attack, hitstun, ko.
// An attack runs startup -> active -> recovery; the hitbox only exists
// during active frames, and a swing can land once.
import { ARENA, BODY, CHARACTERS, FLOOR_Y, GRAVITY } from './config.js';

export function makeFighter(charId, x, facing) {
  const def = CHARACTERS[charId];
  return {
    charId,
    def,
    x,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    facing, // 1 faces right, -1 faces left
    hp: 100,
    roundsWon: 0,
    state: 'idle',
    stateFrame: 0,
    move: null,      // active move name or null
    moveFrame: 0,    // frames since the move started
    hasHit: false,   // this swing already landed
    crouching: false,
    blocking: false,
    airborne: false,
    ko: false,
    width: BODY.width,
    height: BODY.height,
  };
}

export function fighterFront(f) {
  return f.x + (f.facing * f.width) / 2;
}

export function hurtbox(f) {
  const height = f.crouching || f.state === 'crouch' ? BODY.crouchHeight : BODY.height;
  return { x: f.x - f.width / 2, y: f.y - height, w: f.width, h: height };
}

// The attack's hitbox this frame, or null when the move is not active.
export function attackBox(f) {
  if (f.state !== 'attack' || !f.move) return null;
  const m = f.def.moves[f.move];
  const activeStart = m.startup;
  const activeEnd = m.startup + m.active;
  if (f.moveFrame < activeStart || f.moveFrame >= activeEnd) return null;
  const front = fighterFront(f);
  const reach = m.range;
  const top = f.y - m.height - (f.move === 'heavy' ? 30 : 0);
  return {
    x: f.facing === 1 ? front : front - reach,
    y: top,
    w: reach,
    h: m.height + (f.move === 'heavy' ? 30 : 0),
  };
}

function startMove(f, name) {
  f.state = 'attack';
  f.stateFrame = 0;
  f.move = name;
  f.moveFrame = 0;
  f.hasHit = false;
  f.vx = 0;
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export { boxesOverlap };

// One fixed step of one fighter. `foe` is the other fighter (for facing
// and push-apart). Returns events the match layer consumes.
export function stepFighter(f, foe, pad, events) {
  f.stateFrame += 1;
  if (f.ko) return;

  // Face the opponent while standing on the ground and not mid-move.
  if (!f.airborne && f.state !== 'attack' && f.state !== 'hitstun') {
    f.facing = foe.x >= f.x ? 1 : -1;
  }

  if (f.state === 'hitstun') {
    // Recoil drift, then back to idle.
    f.x += f.vx;
    f.vx *= 0.8;
    if (f.stateFrame >= f.hitstunFrames) {
      f.state = 'idle';
      f.stateFrame = 0;
      f.vx = 0;
    }
    return;
  }

  if (f.state === 'attack') {
    f.moveFrame += 1;
    const m = f.def.moves[f.move];
    // A jump kick keeps its forward drift while airborne.
    if (f.airborne) f.x += f.vx;
    if (f.moveFrame >= m.startup + m.active + m.recovery) {
      f.state = f.airborne ? 'jump' : 'idle';
      f.stateFrame = 0;
      f.move = null;
    }
    return;
  }

  const toward = f.facing; // +1 means the foe is to the right
  const awayHeld = pad.left && toward === 1 || pad.right && toward === -1;
  const towardHeld = pad.right && toward === 1 || pad.left && toward === -1;
  f.blocking = !f.airborne && (awayHeld || pad.block) && f.state !== 'jump';
  f.crouching = !f.airborne && pad.block && !awayHeld && f.state !== 'jump';

  // Attacks (grounded).
  if (!f.airborne) {
    if (pad.jabPressed) { startMove(f, 'jab'); return; }
    if (pad.kickPressed) { startMove(f, f.crouching || pad.block ? 'sweep' : 'kick'); return; }
    if (pad.heavyPressed) { startMove(f, 'heavy'); return; }
  } else if (pad.kickPressed && !f.move) {
    startMove(f, 'airkick');
    return;
  }

  // Jump.
  if (pad.jumpPressed && !f.airborne) {
    f.airborne = true;
    f.vy = f.def.jumpV;
    f.state = 'jump';
    f.stateFrame = 0;
    events.push({ type: 'jump', f });
  }

  // Walk: toward the foe at full speed, away at half speed.
  if (!f.airborne) {
    if (towardHeld && !f.blocking) {
      f.x += f.def.walk * toward;
      f.state = 'walk';
    } else if (awayHeld && !f.blocking) {
      f.x -= f.def.walk * 0.55 * toward;
      f.state = 'walk';
    } else if (f.blocking) {
      f.state = 'block';
    } else if (f.crouching) {
      f.state = 'crouch';
    } else {
      f.state = 'idle';
    }
  } else {
    // Air drift.
    if (pad.right) f.x += f.def.walk * 0.5;
    if (pad.left) f.x -= f.def.walk * 0.5;
  }

  // Gravity and landing.
  if (f.airborne) {
    f.vy += GRAVITY;
    f.y += f.vy;
    if (f.y >= FLOOR_Y) {
      f.y = FLOOR_Y;
      f.vy = 0;
      f.airborne = false;
      f.state = 'idle';
      f.stateFrame = 0;
      if (f.move === 'airkick') f.move = null;
      events.push({ type: 'land', f });
    }
  }

  // Stay inside the arena and out of the foe's body.
  f.x = Math.max(ARENA.left, Math.min(ARENA.right, f.x));
  const gap = (f.width + foe.width) / 2 - 4;
  if (!f.airborne && !foe.airborne && Math.abs(f.x - foe.x) < gap) {
    const push = (gap - Math.abs(f.x - foe.x)) / 2;
    if (f.x < foe.x) f.x -= push;
    else f.x += push;
  }
}

// Apply a landed hit to the victim. Returns 'block' or 'hit'.
export function applyHit(attacker, victim, events) {
  const m = attacker.def.moves[attacker.move];
  const blocked = victim.blocking && !victim.airborne && victim.facing === -attacker.facing;
  if (blocked) {
    victim.hp = Math.max(1, victim.hp - 1); // chip damage only
    victim.x += attacker.facing * 4;
    events.push({ type: 'block', at: attackBox(attacker), by: attacker });
    return 'block';
  }
  victim.hp = Math.max(0, victim.hp - m.dmg);
  victim.state = 'hitstun';
  victim.stateFrame = 0;
  victim.hitstunFrames = m.hitstun;
  victim.move = null;
  victim.vx = attacker.facing * m.knock;
  victim.blocking = false;
  victim.crouching = false;
  events.push({ type: 'hit', at: attackBox(attacker), by: attacker, move: attacker.move });
  if (victim.hp <= 0) {
    victim.ko = true;
    victim.state = 'ko';
    victim.stateFrame = 0;
    events.push({ type: 'ko', f: victim });
  }
  return 'hit';
}
