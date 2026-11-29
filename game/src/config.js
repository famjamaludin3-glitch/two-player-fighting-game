// Ember Clash — tuning and move data. One file holds every number the
// fight runs on, so balancing is a config edit, never a code edit.
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 612;
export const ARENA = { left: 80, right: 1200 };
export const ROUND_TIME = 99; // seconds on the round timer
export const MAX_HP = 100;
export const ROUNDS_TO_WIN = 2; // best of 3
export const GRAVITY = 0.85;
export const STEP = 1 / 60;

// A move is: startup frames before the hitbox appears, active frames the
// hitbox lives, recovery frames before the fighter can act again, the
// reach of the hitbox from the fighter's front, its height, damage,
// hitstun on the victim, hitstop (frozen frames on a clean hit) and
// knockback. Reach and recovery differ per move on purpose: spacing and
// punishing a whiffed heavy are the game.
export const CHARACTERS = {
  kobar: {
    id: 'kobar',
    name: 'KOBAR',
    title: 'Ember Fox',
    color: '#ff7a1a',
    dark: '#b34700',
    accent: '#ffd23f',
    skin: '#ff9e45',
    walk: 3.7,
    jumpV: -16,
    // Fast, light, shorter reach: wins by getting in and out.
    moves: {
      jab:   { startup: 4,  active: 3, recovery: 6,  range: 82,  height: 34, dmg: 4,  hitstun: 11, hitstop: 3, knock: 2.2 },
      kick:  { startup: 9,  active: 4, recovery: 12, range: 112, height: 40, dmg: 7,  hitstun: 14, hitstop: 5, knock: 3.5 },
      heavy: { startup: 14, active: 5, recovery: 21, range: 96,  height: 92, dmg: 11, hitstun: 20, hitstop: 7, knock: 6.5 },
      sweep: { startup: 11, active: 4, recovery: 18, range: 132, height: 26, dmg: 6,  hitstun: 18, hitstop: 5, knock: 4.0 },
      airkick: { startup: 6, active: 99, recovery: 8, range: 96, height: 44, dmg: 8, hitstun: 15, hitstop: 5, knock: 4.0 },
    },
  },
  batu: {
    id: 'batu',
    name: 'BATU',
    title: 'Stone Guardian',
    color: '#2fa8a0',
    dark: '#14524d',
    accent: '#9be8d8',
    skin: '#7fc9bf',
    walk: 2.7,
    jumpV: -14.5,
    // Slow, heavy, longer reach: wins by holding space and punishing.
    moves: {
      jab:   { startup: 6,  active: 3, recovery: 8,  range: 88,  height: 36, dmg: 5,  hitstun: 11, hitstop: 3, knock: 2.6 },
      kick:  { startup: 11, active: 4, recovery: 15, range: 128, height: 42, dmg: 9,  hitstun: 15, hitstop: 5, knock: 4.2 },
      heavy: { startup: 16, active: 5, recovery: 24, range: 104, height: 96, dmg: 14, hitstun: 21, hitstop: 8, knock: 8.0 },
      sweep: { startup: 13, active: 4, recovery: 21, range: 146, height: 28, dmg: 7,  hitstun: 18, hitstop: 5, knock: 4.5 },
      airkick: { startup: 7, active: 99, recovery: 10, range: 104, height: 46, dmg: 9, hitstun: 15, hitstop: 5, knock: 4.5 },
    },
  },
};

// How a fighter stands, drawn from these numbers in render.js.
export const BODY = {
  width: 64,   // hurtbox width while standing
  height: 168, // hurtbox height while standing
  crouchHeight: 112,
};
