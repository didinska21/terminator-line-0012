// Lit cockpit: seven glowing gauges, compass ribbon, battery/sun dial and a
// six-part damage diagram under a glareshield, nose pointing at the runway.
import { PARTS } from './config.js';
import { headingDeg } from './physics.js';
import { clamp } from './random.js';

export function drawCockpit(ctx, flight, time) {
  const W = 1280, H = 720;
  // Nose + prop arc over the glareshield
  ctx.fillStyle = flight.craft.paint;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.725, 118, 46, 0, Math.PI, 7); ctx.fill();
  ctx.fillStyle = flight.craft.trim; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.70, 118, 12, 0, Math.PI, 7); ctx.fill();
  // Windshield pillars
  ctx.fillStyle = '#171c33';
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.30); ctx.lineTo(W * 0.10, H * 0.62); ctx.lineTo(W * 0.16, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, H); ctx.lineTo(W, H * 0.30); ctx.lineTo(W * 0.90, H * 0.62); ctx.lineTo(W * 0.84, H); ctx.closePath(); ctx.fill();
  // Panel
  const panelY = H * 0.735;
  const grad = ctx.createLinearGradient(0, panelY, 0, H);
  grad.addColorStop(0, '#232a4e'); grad.addColorStop(1, '#11162e');
  ctx.fillStyle = grad; ctx.fillRect(0, panelY, W, H - panelY);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(0, panelY, W, 4);
  const cy = panelY + (H - panelY) * 0.52, r = (H - panelY) * 0.36;
  const gauges = [
    { label: 'SPEED kt', value: Math.round(flight.speed * 1.94), frac: flight.speed / 96 },
    { label: 'ALT AGL', value: Math.max(0, Math.round((flight.z - 40) * 3.28)), frac: flight.z / 640 },
    { label: 'HDG °', value: Math.round(headingDeg(flight)), frac: headingDeg(flight) / 360 },
    { label: flight.chargeRate >= 0 ? 'CHARGING' : 'SHADOW DRAIN', value: Math.round(flight.battery), frac: flight.battery / flight.capacity, hot: true },
    { label: 'VARIO', value: Math.round(flight.sink * 60), frac: clamp(0.5 + flight.sink / 36, 0, 1) },
    { label: 'MOTOR °', value: Math.round(42 + flight.throttle * 58 + flight.damage[2] * 0.4), frac: flight.throttle },
    { label: 'SUN %', value: Math.round(flight.sun * 100), frac: flight.sun },
  ];
  gauges.forEach((g, i) => {
    const x = W * (0.098 + i * 0.116);
    drawGauge(ctx, x, cy, r, g, time);
  });
  drawDamageDiagram(ctx, W * 0.945, cy, r * 0.8, flight);
  ctx.fillStyle = '#cfe0ff'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(flight.craft.name, 26, panelY + 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = flight.chargeRate >= 0 ? '#8dff9a' : '#ff7a6a';
  ctx.fillText(flight.chargeRate >= 0 ? `☀ CHARGING +${Math.round(flight.chargeRate)}` : `● SHADOW DRAIN ${Math.round(flight.chargeRate)}`, W - 26, panelY + 30);
}
function drawGauge(ctx, x, y, r, g, time) {
  ctx.fillStyle = '#0b0f24'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = g.hot ? '#ffd23e' : '#7f96d8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(160,185,240,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82);
    ctx.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); ctx.stroke();
  }
  const a = Math.PI * 0.75 + clamp(g.frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = g.hot && g.frac < 0.3 ? '#ff3b30' : '#ffd23e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '800 19px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(String(g.value), x, y + r * 0.52);
  ctx.fillStyle = g.hot ? '#ffd76a' : '#9db4e8'; ctx.font = '700 11px system-ui';
  ctx.fillText(g.label, x, y + r * 0.78);
  void time;
}
function drawDamageDiagram(ctx, x, y, r, flight) {
  ctx.fillStyle = '#0b0f24'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7f96d8'; ctx.lineWidth = 3; ctx.stroke();
  const spots = [[-0.55, -0.1], [0, 0.25], [0, -0.55], [0, 0.62], [-0.3, 0.45], [0.3, 0.45]];
  ctx.strokeStyle = 'rgba(200,215,255,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - r * 0.72, y - r * 0.1); ctx.lineTo(x + r * 0.72, y - r * 0.1);
  ctx.moveTo(x, y - r * 0.68); ctx.lineTo(x, y + r * 0.72); ctx.stroke();
  spots.forEach(([sx, sy], i) => {
    const d = flight.damage[i];
    ctx.fillStyle = d > 55 ? '#ff3b30' : d > 22 ? '#ffb84d' : '#2eff7a';
    ctx.beginPath(); ctx.arc(x + sx * r, y + sy * r, 6.5, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#9db4e8'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('6-PART', x, y + r * 0.9);
  void PARTS;
}
