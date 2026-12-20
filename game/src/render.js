// Chase-camera renderer: patchwork dawn valley split by the terminator diagonal,
// mirror river, turbines, lit villages, gold rings and the runway ahead.
import { sunFactorAt, shadeColor, terrainHeight, RUNWAY } from './world.js';
import { clamp } from './random.js';

export function makeCamera(flight, mode) {
  const back = mode === 'cockpit' ? 2 : 118, up = mode === 'cockpit' ? 7 : 34;
  return {
    x: flight.x - Math.sin(flight.heading) * back,
    y: flight.y - Math.cos(flight.heading) * back,
    z: flight.z + up, heading: flight.heading, pitch: flight.pitch * 0.55, roll: flight.roll * 0.45,
  };
}
export function projector(ctx, cam) {
  const W = 1280, H = 720, focal = H * 1.06;
  const sh = Math.sin(cam.heading), ch = Math.cos(cam.heading);
  return function project(x, y, z) {
    const dx = x - cam.x, dy = y - cam.y;
    const fwd = dx * sh + dy * ch;
    const right = dx * ch - dy * sh;
    if (fwd < 14) return null;
    const sx = W / 2 + (right / fwd) * focal + cam.roll * -70;
    const sy = H * 0.46 - ((z - cam.z) / fwd) * focal + cam.pitch * 190;
    return { x: sx, y: sy, fwd, scale: focal / fwd };
  };
}
function poly(ctx, pts, fill) {
  if (pts.some(p => !p)) return;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
export function drawSky(ctx, flight, world, time) {
  const W = 1280, H = 720;
  const sun = flight.sun;
  const grad = ctx.createLinearGradient(0, 0, W, H * 0.62);
  grad.addColorStop(0, '#141b4d'); grad.addColorStop(0.42, '#4a3a78');
  grad.addColorStop(0.68, '#c65d3b'); grad.addColorStop(1, '#ffd98a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // Dawn sun low on the bright side, stars lingering on the indigo side.
  const sunX = W * (0.72 + Math.sin(flight.heading) * 0.1), sunY = H * 0.40;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 340);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(0.25, 'rgba(255,176,84,0.55)'); glow.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H * 0.72);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173.3) % (W * 0.52), sy = (i * 97.7) % (H * 0.34);
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14; ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  void world; void time; void sun;
}
export function drawWorld(ctx, world, flight, cam, time) {
  const project = projector(ctx, cam);
  const quads = [];
  for (const f of world.fields) {
    const cx = f.x + 130, cy = f.y + 130;
    const d = Math.hypot(cx - cam.x, cy - cam.y);
    if (d > 3400) continue;
    quads.push({ f, d });
  }
  quads.sort((a, b) => b.d - a.d);
  for (const { f } of quads) {
    const s = 262, h = f.h;
    const pts = [project(f.x, f.y, h), project(f.x + s, f.y, h), project(f.x + s, f.y + s, h), project(f.x, f.y + s, h)];
    const sun = sunFactorAt(world, f.x + 130, f.y + 130, h);
    poly(ctx, pts, shadeColor(f.crop, sun));
    if (pts.every(Boolean)) {
      ctx.strokeStyle = 'rgba(30,40,30,0.22)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y)); ctx.closePath(); ctx.stroke();
      // Crop rows so a near field never reads as one flat colour slab.
      ctx.strokeStyle = sun > 0.5 ? 'rgba(90,60,20,0.28)' : 'rgba(140,160,230,0.20)';
      for (let i = 1; i < 5; i++) {
        const t = i / 5;
        ctx.beginPath();
        ctx.moveTo(pts[0].x + (pts[3].x - pts[0].x) * t, pts[0].y + (pts[3].y - pts[0].y) * t);
        ctx.lineTo(pts[1].x + (pts[2].x - pts[1].x) * t, pts[1].y + (pts[2].y - pts[1].y) * t);
        ctx.stroke();
      }
    }
  }
  drawRiver(ctx, world, project);
  drawShadowValleys(ctx, world, project);
  drawVillages(ctx, world, project);
  drawTrees(ctx, world, project);
  drawRunway(ctx, world, project, time);
  drawTurbines(ctx, world, project, time);
  drawRings(ctx, world, project, time);
  drawClouds(ctx, world, project);
  return project;
}
function drawRiver(ctx, world, project) {
  ctx.lineCap = 'round';
  for (let i = 0; i < world.river.length - 1; i++) {
    const a = world.river[i], b = world.river[i + 1];
    const pa = project(a.x, a.y, terrainHeight(a.x, a.y) + 2), pb = project(b.x, b.y, terrainHeight(b.x, b.y) + 2);
    if (!pa || !pb) continue;
    const sun = sunFactorAt(world, a.x, a.y, 60);
    ctx.strokeStyle = sun > 0.5 ? 'rgba(255,214,130,0.92)' : 'rgba(84,110,190,0.9)';
    ctx.lineWidth = clamp(46 * pa.scale, 2, 30);
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
  }
}
function drawShadowValleys(ctx, world, project) {
  for (const v of world.shadowValleys) {
    const p = project(v.x, v.y, terrainHeight(v.x, v.y) + 4);
    if (!p) continue;
    const r = v.r * p.scale;
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.1, p.x, p.y, r);
    g.addColorStop(0, 'rgba(18,22,66,0.55)'); g.addColorStop(1, 'rgba(18,22,66,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.42, 0, 0, 7); ctx.fill();
  }
}
function runwayCorners() {
  const sh = Math.sin(RUNWAY.heading), ch = Math.cos(RUNWAY.heading);
  const L = RUNWAY.length / 2, Wd = RUNWAY.width / 2;
  return [[-L, -Wd], [L, -Wd], [L, Wd], [-L, Wd]].map(([a, b]) => ({
    x: RUNWAY.x + a * sh + b * ch, y: RUNWAY.y + a * ch - b * sh,
  }));
}
function drawRunway(ctx, world, project, time) {
  const h = terrainHeight(RUNWAY.x, RUNWAY.y) + 16;
  const sh = Math.sin(RUNWAY.heading), ch = Math.cos(RUNWAY.heading);
  const at = (along, across) => project(RUNWAY.x + along * sh + across * ch, RUNWAY.y + along * ch - across * sh, h);
  // Segmented strip so the near end still draws when the camera is over the runway.
  for (let a = -360; a < 360; a += 45) {
    const pts = [at(a, -23), at(a + 45, -23), at(a + 45, 23), at(a, 23)];
    poly(ctx, pts, '#232936');
    if (pts.every(Boolean)) {
      ctx.strokeStyle = 'rgba(245,242,228,0.85)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y);
      ctx.moveTo(pts[3].x, pts[3].y); ctx.lineTo(pts[2].x, pts[2].y); ctx.stroke();
    }
  }
  ctx.fillStyle = '#f5f2e4';
  for (let a = -320; a <= 320; a += 64) {
    const p = at(a, 0);
    if (p) ctx.fillRect(p.x - 3 * p.scale, p.y - 1.5 * p.scale, 6 * p.scale, 3 * p.scale);
  }
  for (let a = -360; a <= 360; a += 60) for (const side of [-1, 1]) {
    const p = at(a, side * 30);
    if (!p) continue;
    ctx.fillStyle = Math.sin(time * 4 + a) > 0 ? '#ffe9a3' : '#ffb84d';
    ctx.beginPath(); ctx.arc(p.x, p.y, clamp(2.6 * p.scale, 1.4, 5), 0, 7); ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const p = at(-300, 44 + i * 13);
    if (!p) continue;
    ctx.fillStyle = i < 2 ? '#ffffff' : '#ff3b30';
    ctx.beginPath(); ctx.arc(p.x, p.y, clamp(3.4 * p.scale, 2, 7), 0, 7); ctx.fill();
  }
  void world;
}
function drawVillages(ctx, world, project) {
  for (const v of world.villages) {
    const base = terrainHeight(v.x, v.y);
    for (let i = 0; i < v.houses; i++) {
      const hx = v.x + ((i * 67) % 190) - 95, hy = v.y + ((i * 113) % 170) - 85;
      const p = project(hx, hy, base + 14), q = project(hx, hy, base);
      if (!p || !q) continue;
      const w = clamp(17 * p.scale, 2, 26), hgt = Math.max(3, q.y - p.y);
      const sun = sunFactorAt(world, hx, hy, base);
      ctx.fillStyle = sun > 0.5 ? '#8a5a3b' : '#2c3358'; ctx.fillRect(p.x - w / 2, p.y, w, hgt);
      ctx.fillStyle = sun > 0.5 ? '#b5533c' : '#1d2347';
      ctx.beginPath(); ctx.moveTo(p.x - w * 0.62, p.y); ctx.lineTo(p.x, p.y - hgt * 0.55); ctx.lineTo(p.x + w * 0.62, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = v.served ? '#8dff9a' : '#ffd76a';
      ctx.fillRect(p.x - w * 0.16, p.y + hgt * 0.35, Math.max(1.6, w * 0.14), Math.max(1.6, hgt * 0.2));
    }
    if (v.needsCrate && !v.served) {
      const p = project(v.x, v.y, base + 95);
      if (p) { ctx.fillStyle = '#ffd76a'; ctx.font = `700 ${clamp(15 * p.scale, 9, 20)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('✚ ' + v.name, p.x, p.y); }
    }
  }
}
function drawTrees(ctx, world, project) {
  for (const t of world.trees) {
    const base = terrainHeight(t.x, t.y);
    const p = project(t.x, t.y, base + 26 * t.s), q = project(t.x, t.y, base);
    if (!p || !q || p.fwd > 2400) continue;
    const sun = sunFactorAt(world, t.x, t.y, base);
    ctx.strokeStyle = sun > 0.5 ? '#5a4030' : '#232a4e'; ctx.lineWidth = clamp(2.4 * p.scale, 1, 4);
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.fillStyle = sun > 0.5 ? 'rgba(62,110,52,0.92)' : 'rgba(30,44,84,0.92)';
    ctx.beginPath(); ctx.arc(p.x, p.y, clamp(15 * t.s * p.scale, 2, 22), 0, 7); ctx.fill();
  }
}
function drawTurbines(ctx, world, project, time) {
  for (const t of world.turbines) {
    const base = terrainHeight(t.x, t.y);
    const hub = project(t.x, t.y, base + t.h), foot = project(t.x, t.y, base);
    if (!hub || !foot || hub.fwd > 3000) continue;
    const sun = sunFactorAt(world, t.x, t.y, base + t.h);
    ctx.strokeStyle = sun > 0.5 ? '#f2ead8' : '#aeb8e8'; ctx.lineWidth = clamp(3.2 * hub.scale, 1.2, 6);
    ctx.beginPath(); ctx.moveTo(foot.x, foot.y); ctx.lineTo(hub.x, hub.y); ctx.stroke();
    const blade = clamp(38 * hub.scale, 5, 64);
    for (let i = 0; i < 3; i++) {
      const a = time * 1.7 + t.phase + i * 2.094;
      ctx.beginPath(); ctx.moveTo(hub.x, hub.y);
      ctx.lineTo(hub.x + Math.cos(a) * blade, hub.y + Math.sin(a) * blade); ctx.stroke();
    }
    ctx.fillStyle = '#ff5a4d'; ctx.beginPath(); ctx.arc(hub.x, hub.y, clamp(2.6 * hub.scale, 1.4, 4.5), 0, 7); ctx.fill();
  }
}
function drawRings(ctx, world, project, time) {
  const activeIdx = world.rings.findIndex(r => !r.done);
  world.rings.forEach((ring, idx) => {
    if (ring.done || idx > activeIdx + 1) return;
    const active = idx === activeIdx;
    const p = project(ring.x, ring.y, ring.z);
    if (!p) return;
    const r = ring.r * p.scale;
    ctx.strokeStyle = active ? '#ffd23e' : 'rgba(255,210,62,0.45)';
    ctx.lineWidth = clamp(5.5 * p.scale, 2, 11);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.82, r, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = clamp(1.8 * p.scale, 1, 3.5);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.82, r, 0, -0.6 + Math.sin(time * 2) * 0.2, 0.9); ctx.stroke();
    if (active) {
      ctx.fillStyle = '#fff3c4'; ctx.font = `800 ${clamp(17 * p.scale, 11, 24)}px system-ui`; ctx.textAlign = 'center';
      ctx.fillText('▼ RING', p.x, p.y - r - 10);
    }
  });
}
function drawClouds(ctx, world, project) {
  for (const c of world.clouds) {
    const p = project(c.x, c.y, c.z);
    if (!p || p.fwd > 3200) continue;
    const sun = sunFactorAt(world, c.x, c.y, c.z);
    ctx.fillStyle = sun > 0.5 ? 'rgba(255,226,196,0.82)' : 'rgba(88,96,160,0.72)';
    const r = c.s * p.scale;
    for (const [ox, oy, s] of [[0, 0, 1], [-0.55, 0.14, 0.66], [0.55, 0.12, 0.72], [0.1, -0.24, 0.6]]) {
      ctx.beginPath(); ctx.ellipse(p.x + ox * r, p.y + oy * r * 0.4, r * s, r * s * 0.36, 0, 0, 7); ctx.fill();
    }
  }
}
