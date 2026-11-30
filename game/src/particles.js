// Sparks, dust and the burst when a hit lands. Each mote has a
// position, a velocity, a life, a size and a colour; gravity pulls
// the dust down and the sparks fade fast.
import { makeRandom } from './random.js';

export function makeParticles(rng) {
  const motes = [];
  return {
    count: () => motes.length,
    clear() { motes.length = 0; },
    burst(x, y, color, n) {
      for (let i = 0; i < n; i += 1) {
        const angle = rng.next() * Math.PI * 2;
        const speed = 2 + rng.next() * 5;
        motes.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1,
          life: 14 + rng.next() * 10,
          age: 0,
          size: 2 + rng.next() * 4,
          color,
          spark: true,
        });
      }
    },
    dust(x, y) {
      for (let i = 0; i < 6; i += 1) {
        motes.push({
          x: x - 20 + rng.next() * 40, y: y - 2,
          vx: (rng.next() - 0.5) * 2,
          vy: -0.5 - rng.next(),
          life: 18 + rng.next() * 10,
          age: 0,
          size: 3 + rng.next() * 4,
          color: '#d8c9a8',
          spark: false,
        });
      }
    },
    step() {
      for (let i = motes.length - 1; i >= 0; i -= 1) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy;
        if (m.spark) m.vy += 0.12;
        else m.vy += 0.06;
        m.age += 1;
        if (m.age >= m.life) motes.splice(i, 1);
      }
    },
    draw(ctx) {
      for (const m of motes) {
        const left = 1 - m.age / m.life;
        ctx.globalAlpha = left;
        if (m.spark) {
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(m.x - m.vx * 2.2, m.y - m.vy * 2.2);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

export function makeRandomSeed() {
  return makeRandom((Date.now() % 2147483647) || 1);
}
