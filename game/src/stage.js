// The moonlit bamboo grove: night sky, full moon, bamboo, stone
// lanterns, fireflies and the wooden platform. Dark and quiet, so
// the fighters always read first.
import { FLOOR_Y, VIEW } from './config.js';

// Fixed stars, so the sky is identical in every render.
const STARS = [];
for (let i = 0; i < 40; i += 1) {
  STARS.push([(i * 373 + 61) % 1280, ((i * 197 + 29) % 260) + 12, (i % 3) + 1]);
}

const BAMBOO_LEFT = [
  { x: 86, tilt: -8, tall: 430 },
  { x: 138, tilt: 6, tall: 500 },
  { x: 192, tilt: -4, tall: 380 },
];
const BAMBOO_RIGHT = [
  { x: 1096, tilt: 5, tall: 470 },
  { x: 1150, tilt: -7, tall: 520 },
  { x: 1206, tilt: 4, tall: 400 },
];
const LEAVES = [
  { x: 120, y: 150, a: -0.5 }, { x: 170, y: 210, a: 0.4 },
  { x: 1120, y: 130, a: 0.5 }, { x: 1180, y: 200, a: -0.4 },
  { x: 90, y: 260, a: 0.3 }, { x: 1220, y: 260, a: -0.3 },
];
const CRATERS = [
  { x: 962, y: 148, r: 8 }, { x: 1006, y: 188, r: 6 }, { x: 998, y: 138, r: 5 },
];

function bamboo(ctx, stalk) {
  ctx.save();
  ctx.translate(stalk.x, FLOOR_Y);
  ctx.rotate((stalk.tilt * Math.PI) / 180);
  ctx.fillStyle = '#0d2b1c';
  ctx.fillRect(-7, -stalk.tall, 14, stalk.tall);
  ctx.fillStyle = '#16402a';
  for (let y = -stalk.tall + 40; y < 0; y += 62) ctx.fillRect(-9, y, 18, 5);
  ctx.restore();
}

function lantern(ctx, lx) {
  ctx.fillStyle = 'rgba(255,180,94,0.14)';
  ctx.beginPath();
  ctx.arc(lx, FLOOR_Y - 66, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(lx - 26, FLOOR_Y - 96, 52, 10);
  ctx.fillRect(lx - 18, FLOOR_Y - 86, 36, 26);
  ctx.fillStyle = '#ffb45e';
  ctx.fillRect(lx - 10, FLOOR_Y - 80, 20, 14);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(lx - 22, FLOOR_Y - 60, 44, 8);
  ctx.fillRect(lx - 14, FLOOR_Y - 52, 28, 52);
}

export function drawStage(ctx, frame) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#070b24');
  sky.addColorStop(0.5, '#14294f');
  sky.addColorStop(0.78, '#2e5a7d');
  sky.addColorStop(1, '#3d6f8e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars.
  for (const [sx, sy, sr] of STARS) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Full moon, upper right, halo first, then the disc, then craters.
  ctx.fillStyle = 'rgba(246,236,210,0.16)';
  ctx.beginPath();
  ctx.arc(985, 168, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6ecd2';
  ctx.beginPath();
  ctx.arc(985, 168, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,180,150,0.45)';
  for (const c of CRATERS) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bamboo clusters left and right, dark against the sky.
  for (const stalk of [...BAMBOO_LEFT, ...BAMBOO_RIGHT]) bamboo(ctx, stalk);
  // Bamboo leaves.
  ctx.fillStyle = '#16402a';
  for (const leaf of LEAVES) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Stone lanterns with a warm glow, clear of the fighting lane.
  lantern(ctx, 285);
  lantern(ctx, 1000);
  // Fireflies on slow deterministic paths.
  for (let i = 0; i < 12; i += 1) {
    const fx = 240 + ((i * 83) % 800) + Math.sin(frame / 55 + i * 1.7) * 22;
    const fy = 300 + ((i * 47) % 240) + Math.cos(frame / 70 + i) * 14;
    const glow = 0.35 + 0.35 * Math.sin(frame / 24 + i * 2.1);
    ctx.fillStyle = `rgba(190,255,150,${glow})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wooden platform floor.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.fillStyle = '#4d3823';
  ctx.fillRect(0, FLOOR_Y, VIEW.width, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 8);
    ctx.lineTo(x - 36, VIEW.height);
    ctx.stroke();
  }
  // Centre mark.
  ctx.fillStyle = 'rgba(255,210,63,0.7)';
  ctx.beginPath();
  ctx.ellipse(640, FLOOR_Y + 40, 58, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}
