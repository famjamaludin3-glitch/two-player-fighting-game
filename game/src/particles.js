// Hit sparks, block sparks and landing dust. Particles are cosmetic:
// they never change the fight, only how it reads.
export function makeParticles(rng) {
  const list = [];
  return {
    burst(x, y, color, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = rng.range(0, Math.PI * 2);
        const speed = rng.range(2, 8);
        list.push({
          kind: 'spark', x, y,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1,
          life: 0, max: rng.range(10, 18), color,
          size: rng.range(3.5, 7.5),
        });
      }
      // One bright core flash at the impact point.
      list.push({ kind: 'flash', x, y, life: 0, max: 7, color: '#ffffff', size: 46 });
    },
    dust(x, y) {
      for (let i = 0; i < 6; i += 1) {
        list.push({
          kind: 'dust', x: x + rng.range(-24, 24), y: y - rng.range(0, 6),
          vx: rng.range(-1.2, 1.2), vy: rng.range(-1.4, -0.3),
          life: 0, max: rng.range(14, 26), color: '#cbb89a', size: rng.range(4, 9),
        });
      }
    },
    step() {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'spark') p.vy += 0.25;
        if (p.kind === 'dust') { p.vx *= 0.96; p.vy *= 0.96; p.size += 0.4; }
        if (p.life >= p.max) list.splice(i, 1);
      }
    },
    clear() {
      list.length = 0;
    },
    draw(ctx) {
      for (const p of list) {
        const t = 1 - p.life / p.max;
        if (p.kind === 'flash') {
          ctx.save();
          ctx.globalAlpha = t;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.5;
          const r = p.size * (1 - t * 0.5);
          // Starburst: radiating spikes from the impact point.
          ctx.beginPath();
          for (let i = 0; i < 8; i += 1) {
            const a = (i / 8) * Math.PI * 2 + 0.4;
            ctx.moveTo(p.x + Math.cos(a) * r * 0.25, p.y + Math.sin(a) * r * 0.25);
            ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
          }
          ctx.stroke();
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'spark') {
          ctx.save();
          ctx.globalAlpha = t;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = t * 0.55;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    },
  };
}
