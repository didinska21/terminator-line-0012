// The dawn valley: patchwork fields, a mirror river, wind turbines, lit villages,
// shadow valleys that spend battery, one runway, and the moving terminator line.
import { WORLD, sortieSpec } from './config.js';
import { makeRandom, hash2, clamp, smoothstep } from './random.js';

const CROPS = ['#d9a441', '#7fae4c', '#c96f2e', '#5d9248', '#e3c878', '#a8b84b', '#b5533c', '#6f9e57', '#e8d9a0', '#4e7d4a'];
export const RUNWAY = { x: 900, y: -1500, heading: WORLD.runwayHeading, length: 720, width: 46 };

export function terrainHeight(x, y) {
  const ridge = Math.max(0, Math.sin(x * 0.00055 + 1.2)) * 95 + Math.max(0, Math.cos(y * 0.0007 - 0.4)) * 55;
  const valley = Math.exp(-Math.pow((x + 700 - y * 0.32) / 620, 2)) * -38;
  return 24 + ridge + valley + hash2(Math.floor(x / 260), Math.floor(y / 260)) * 7;
}
export function buildWorld(sortieIndex) {
  const spec = sortieSpec(sortieIndex);
  const rnd = makeRandom(9100 + sortieIndex * 733);
  const fields = [];
  const half = WORLD.size / 2;
  for (let gx = -half; gx < half; gx += WORLD.field)
    for (let gy = -half; gy < half; gy += WORLD.field)
      fields.push({ x: gx, y: gy, crop: CROPS[Math.floor(hash2(gx / 26, gy / 26) * CROPS.length)], h: terrainHeight(gx + 130, gy + 130) });
  const river = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; river.push({ x: -1900 + t * 3600 + Math.sin(t * 9.2) * 330, y: -2400 + t * 4800 }); }
  const turbines = Array.from({ length: 26 }, (_, i) => ({ x: -2100 + rnd() * 4200, y: -2200 + rnd() * 4400, phase: rnd() * 6.28, h: 92 + rnd() * 30 }));
  const villages = Array.from({ length: 7 }, (_, i) => ({
    name: ['Emberford', 'Lowmere', 'Sunwick', 'Indigo Holt', 'Goldacre', 'Vesper', 'Dawnmarket'][i],
    x: -1800 + rnd() * 3600, y: -1900 + rnd() * 3800, houses: 9 + Math.floor(rnd() * 8), lit: rnd(),
    needsCrate: i < spec.crates + 2, served: false,
  }));
  const shadowValleys = Array.from({ length: 5 }, () => ({ x: -1600 + rnd() * 3200, y: -1800 + rnd() * 3600, r: 520 + rnd() * 420 }));
  const rings = [];
  let px = RUNWAY.x, py = RUNWAY.y + 500;
  for (let i = 0; i < spec.rings + 3; i++) {
    px += (rnd() - 0.28) * 1500; py += 620 + rnd() * 520;
    px = clamp(px, -2050, 2050); py = clamp(py, -2050, 2250);
    rings.push({ x: px, y: py, z: 150 + rnd() * 190, r: 62, done: false, id: i });
  }
  const trees = Array.from({ length: 240 }, () => ({ x: -2500 + rnd() * 5000, y: -2500 + rnd() * 5000, s: 0.7 + rnd() * 0.9 }));
  const clouds = Array.from({ length: 22 }, () => ({ x: -2600 + rnd() * 5200, y: -2600 + rnd() * 5200, z: 430 + rnd() * 190, s: 90 + rnd() * 170 }));
  return { spec, fields, river, turbines, villages, shadowValleys, rings, trees, clouds, terminatorX: -1250 + sortieIndex * 60 };
}
// Sun factor 0 = deep indigo night, 1 = full dawn gold. The terminator is a diagonal
// line sweeping east; shadow valleys and low altitude behind ridges deepen the shade.
export function sunFactorAt(world, x, y, z) {
  const lineX = world.terminatorX + y * world.spec.sun.slope;
  let sun = smoothstep(-260, 340, x - lineX);
  for (const v of world.shadowValleys) {
    const d = Math.hypot(x - v.x, y - v.y);
    if (d < v.r) sun *= 0.18 + 0.82 * smoothstep(v.r * 0.45, v.r, d) * clamp(z / 300, 0.25, 1);
  }
  return clamp(sun, 0, 1);
}
export function shadeColor(hex, sun) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const nr = 26 + r * 0.16, ng = 30 + g * 0.18, nb = 74 + b * 0.42;      // indigo night
  const dr = Math.min(255, r * 1.14 + 26), dg = Math.min(255, g * 1.05 + 12), db = b * 0.82; // dawn gold
  r = nr + (dr - nr) * sun; g = ng + (dg - ng) * sun; b = nb + (db - nb) * sun;
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
