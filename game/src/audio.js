// Every sound is a short Web Audio oscillator burst — no files.
// The first user gesture creates the context (browsers require it).
export function makeSound() {
  let ctx = null;
  const wake = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const blip = (freq, dur, kind, vol) => {
    const ac = wake();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.4), ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  };
  return {
    hit(move) {
      const heavy = move === 'talon' || move === 'slam';
      blip(heavy ? 95 : 150, heavy ? 0.22 : 0.13, 'triangle', 0.32);
    },
    block() { blip(320, 0.08, 'square', 0.14); },
    ko() {
      blip(70, 0.6, 'sawtooth', 0.3);
      setTimeout(() => blip(46, 0.7, 'sawtooth', 0.24), 130);
    },
    ui() { blip(520, 0.07, 'sine', 0.16); },
  };
}
