// Keyboard input for two players on one keyboard, plus edge detection
// (pressedThisFrame) so an attack fires exactly once per key press.
// P1: A/D move, W jump, S block, F jab, G kick, H heavy.
// P2: arrows move/jump/block, K jab, L kick, ; heavy.
// Enter/Space starts, R rematches. Clicking the canvas also starts.
const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', heavy: 'KeyH',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'KeyK', kick: 'KeyL', heavy: 'Semicolon',
};

function blankPad() {
  return { left: false, right: false, jump: false, block: false, jab: false, kick: false, heavy: false };
}

export function makeInput() {
  const held = new Set();
  const pressed = new Set();
  let startPressed = false;
  let rematchPressed = false;

  function onKeyDown(event) {
    if (event.repeat) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    held.add(event.code);
    pressed.add(event.code);
    if (event.code === 'Enter' || event.code === 'Space') startPressed = true;
    if (event.code === 'KeyR') rematchPressed = true;
  }
  function onKeyUp(event) {
    held.delete(event.code);
  }

  function readPad(map) {
    const pad = blankPad();
    for (const [action, code] of Object.entries(map)) {
      pad[action] = held.has(code);
      pad[`${action}Pressed`] = pressed.has(code);
    }
    return pad;
  }

  return {
    attach(canvas) {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      canvas.addEventListener('pointerdown', () => { startPressed = true; });
    },
    // Read the current state and clear the edge flags for the next frame.
    read() {
      const state = {
        p1: readPad(P1_KEYS),
        p2: readPad(P2_KEYS),
        start: startPressed,
        rematch: rematchPressed,
      };
      pressed.clear();
      startPressed = false;
      rematchPressed = false;
      return state;
    },
    // For scripted screenshot scenes: build an input state from plain flags.
    script(p1 = {}, p2 = {}) {
      const pad = (flags) => ({
        left: !!flags.left, right: !!flags.right, jump: !!flags.jump, block: !!flags.block,
        jab: !!flags.jab, kick: !!flags.kick, heavy: !!flags.heavy,
        leftPressed: !!flags.left, rightPressed: !!flags.right,
        jumpPressed: !!flags.jump, blockPressed: !!flags.block,
        jabPressed: !!flags.jab, kickPressed: !!flags.kick, heavyPressed: !!flags.heavy,
      });
      return { p1: pad(p1), p2: pad(p2), start: false, rematch: false };
    },
  };
}
