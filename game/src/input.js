// Two players, one keyboard. A pad is a plain object of held flags
// plus pressed-this-frame flags, so an attack fires exactly once per
// key press. P1: A/D move, W jump, S block, F jab, G kick, H heavy.
// P2: arrows move/jump/block, K jab, L kick, ; heavy. Enter or Space
// starts a match, R rematches, clicking the canvas also starts.
const ACTIONS = ['left', 'right', 'jump', 'block', 'jab', 'kick', 'heavy'];
const P1_CODES = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH'];
const P2_CODES = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL', 'Semicolon'];

function emptyPad() {
  const pad = {};
  for (const a of ACTIONS) {
    pad[a] = false;
    pad[`${a}Pressed`] = false;
  }
  return pad;
}

export function makeInput() {
  const held = new Set();
  const tapped = new Set();
  let startTapped = false;
  let rematchTapped = false;

  function down(event) {
    if (event.repeat) return;
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'ArrowUp' || event.code === 'ArrowDown' || event.code === 'Space') event.preventDefault();
    held.add(event.code);
    tapped.add(event.code);
    if (event.code === 'Enter' || event.code === 'Space') startTapped = true;
    if (event.code === 'KeyR') rematchTapped = true;
  }
  function up(event) {
    held.delete(event.code);
  }

  function padFrom(codes) {
    const pad = emptyPad();
    for (let i = 0; i < ACTIONS.length; i += 1) {
      const action = ACTIONS[i];
      const code = codes[i];
      pad[action] = held.has(code);
      pad[`${action}Pressed`] = tapped.has(code);
    }
    return pad;
  }

  return {
    attach(canvas) {
      window.addEventListener('keydown', down);
      window.addEventListener('keyup', up);
      canvas.addEventListener('pointerdown', () => { startTapped = true; });
    },
    // Read the current state, then clear the edge flags for next frame.
    read() {
      const state = { p1: padFrom(P1_CODES), p2: padFrom(P2_CODES), start: startTapped, rematch: rematchTapped };
      tapped.clear();
      startTapped = false;
      rematchTapped = false;
      return state;
    },
    // Scripted scenes build a pad from plain flags instead of keys.
    script(p1 = {}, p2 = {}) {
      const build = (flags) => {
        const pad = emptyPad();
        for (const a of ACTIONS) {
          pad[a] = !!flags[a];
          pad[`${a}Pressed`] = !!flags[a];
        }
        return pad;
      };
      return { p1: build(p1), p2: build(p2), start: false, rematch: false };
    },
  };
}
