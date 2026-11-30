// Stormbreak tuning. All the numbers the fight runs on sit in this
// one file, so balancing never touches the fighting code itself.
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 636;
export const ARENA = { left: 70, right: 1210 };
export const ROUND_TIME = 99; // seconds on the round clock
export const MAX_HP = 100;
export const ROUNDS_TO_WIN = 2; // first to two round wins takes the match
export const GRAVITY = 0.85;

// One move is nine numbers, always in this order:
//   [windup, active, recover, reach, height, damage, stun, freeze, push]
// Windup is the frames before the hitbox appears, active the frames
// it lives, recover the frames before the fighter can act again.
// Reach is measured from the fighter's front, stun is the victim's
// frozen frames, freeze is the hitstop both fighters feel, push is
// the knockback. Reach and recover differ per move on purpose:
// spacing and punishing a whiffed heavy are the whole game.
const FIELDS = ['windup', 'active', 'recover', 'reach', 'height', 'dmg', 'stun', 'freeze', 'push'];
function moveSet(table) {
  const out = {};
  for (const name of Object.keys(table)) {
    const nums = table[name];
    const m = {};
    for (let i = 0; i < FIELDS.length; i += 1) m[FIELDS[i]] = nums[i];
    out[name] = m;
  }
  return out;
}

export const CHARACTERS = {
  kala: {
    id: 'kala', name: 'KALA', title: 'Storm Heron',
    color: '#e8f0ff', dark: '#5a76c2', accent: '#8fd0ff', skin: '#f4f7ff',
    walk: 3.9, jumpV: -16.5,
    // Tall, long reach, quick, light: wins by striking from range.
    moves: moveSet({
      jab: [5, 3, 7, 96, 40, 4, 12, 3, 2.0],
      slash: [10, 4, 13, 148, 46, 8, 15, 5, 3.8],
      talon: [15, 5, 23, 110, 110, 12, 21, 8, 7.0],
      sweep: [12, 4, 19, 150, 28, 7, 19, 5, 4.2],
      dive: [7, 99, 9, 112, 48, 9, 16, 5, 4.2],
    }),
  },
  gora: {
    id: 'gora', name: 'GORA', title: 'Ember Boar',
    color: '#d95f2b', dark: '#7a2f14', accent: '#ffc46b', skin: '#e07a45',
    walk: 2.6, jumpV: -14,
    // Short, wide, slow, heavy: wins by walking through hits and
    // answering with one crushing blow.
    moves: moveSet({
      jab: [7, 3, 9, 78, 44, 6, 12, 4, 3.0],
      charge: [12, 5, 16, 118, 52, 10, 16, 6, 5.5],
      slam: [18, 5, 26, 100, 104, 15, 22, 9, 9.0],
      rake: [14, 4, 22, 130, 30, 8, 19, 5, 4.8],
      slamAir: [8, 99, 11, 100, 50, 10, 16, 6, 5.0],
    }),
  },
};

// Logical body sizes, the boxes the rules use. What the eye sees is
// bigger: VISUAL_SCALE below stretches each fighter for the screen.
export const BODY = {
  kala: { width: 72, height: 200, crouchHeight: 132 },
  gora: { width: 96, height: 176, crouchHeight: 118 },
};
export const VISUAL_SCALE = { kala: 1.9, gora: 1.85 };
