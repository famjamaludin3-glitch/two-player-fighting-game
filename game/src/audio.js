// Tiny WebAudio synth: short beeps for hits, blocks and KOs. No audio
// files, no network — everything is an oscillator. Silent until the
// player presses a key, as browsers require.
export function makeSound() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  function blip(freq, dur, type, gain) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    hit(move) {
      if (move === 'heavy') blip(90, 0.18, 'square', 0.12);
      else if (move === 'kick') blip(140, 0.1, 'square', 0.09);
      else blip(200, 0.07, 'square', 0.07);
    },
    block() { blip(320, 0.06, 'triangle', 0.06); },
    ko() {
      blip(70, 0.5, 'sawtooth', 0.12);
      setTimeout(() => blip(55, 0.6, 'sawtooth', 0.1), 120);
    },
  };
}
