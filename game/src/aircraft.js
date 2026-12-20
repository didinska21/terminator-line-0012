// The solar aircraft in chase view: long panel wings split-lit by the terminator —
// gold glint on the dawn side, indigo glass on the shadow side — crate slung below.
export function drawAircraftChase(ctx, flight, time) {
  const W = 1280, H = 720;
  const cx = W / 2, cy = H * 0.60 + Math.sin(time * 2.1) * 4;
  const bank = flight.roll * 0.55, pitchSquash = 1 - Math.abs(flight.pitch) * 0.35;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(bank); ctx.scale(1, pitchSquash);
  const span = flight.craft.wing * 13.5; // long solar wing, the silhouette signature
  // Shadow-side wing (left): indigo panels. Dawn-side wing (right): gold glint.
  drawSolarWing(ctx, -1, span, flight, time);
  drawSolarWing(ctx, 1, span, flight, time);
  // Tailplane + twin fins
  ctx.fillStyle = flight.craft.paint;
  ctx.beginPath(); ctx.moveTo(-118, 58); ctx.lineTo(118, 58); ctx.lineTo(88, 84); ctx.lineTo(-88, 84); ctx.closePath(); ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = flight.craft.trim;
    ctx.beginPath(); ctx.moveTo(side * 92, 84); ctx.lineTo(side * 92, 30); ctx.lineTo(side * 118, 58); ctx.lineTo(side * 118, 84); ctx.closePath(); ctx.fill();
  }
  // Fuselage: bright nose toward dawn, shaded tail
  const body = ctx.createLinearGradient(-46, 0, 46, 0);
  body.addColorStop(0, '#3a4470'); body.addColorStop(0.42, flight.craft.paint); body.addColorStop(1, '#fff7dd');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -128); ctx.quadraticCurveTo(40, -96, 44, -20); ctx.quadraticCurveTo(42, 58, 20, 92);
  ctx.lineTo(-20, 92); ctx.quadraticCurveTo(-42, 58, -44, -20); ctx.quadraticCurveTo(-40, -96, 0, -128);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,44,80,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  // Canopy glass catching first light
  const glass = ctx.createLinearGradient(-26, -104, 26, -40);
  glass.addColorStop(0, '#1c2a5e'); glass.addColorStop(0.6, '#3f7fbf'); glass.addColorStop(1, '#ffe2a0');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -72, 25, 38, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(10, -88, 7, 15, -0.4, 0, 7); ctx.fill();
  // Trim stripe + registration
  ctx.fillStyle = flight.craft.trim; ctx.fillRect(-43, 6, 86, 11);
  ctx.fillStyle = '#232a4e'; ctx.font = '800 17px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(flight.craft.name.split(' ')[0], 0, 44);
  // Propeller blur + spinner (motor state visible)
  if (flight.battery > 0 && flight.throttle > 0.04) {
    ctx.strokeStyle = 'rgba(240,244,255,0.5)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, -132, 66, 13, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,64,90,0.65)'; ctx.lineWidth = 4;
    const a = time * 46;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * -62, -132 + Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 62, -132 - Math.sin(a) * 8); ctx.stroke();
  }
  ctx.fillStyle = flight.craft.trim; ctx.beginPath(); ctx.arc(0, -130, 11, 0, 7); ctx.fill();
  // Landing gear + slung medicine crate
  ctx.strokeStyle = '#2c3358'; ctx.lineWidth = 6;
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 26, 66); ctx.lineTo(side * 44, 104); ctx.stroke(); }
  ctx.fillStyle = '#22263c';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(side * 47, 110, 11, 15, 0, 0, 7); ctx.fill(); }
  if (flight.crates > 0) {
    ctx.strokeStyle = 'rgba(40,40,60,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, 78); ctx.lineTo(-20, 112); ctx.moveTo(16, 78); ctx.lineTo(20, 112); ctx.stroke();
    ctx.fillStyle = '#b07a3f'; ctx.fillRect(-27, 112, 54, 36);
    ctx.strokeStyle = '#7a5226'; ctx.lineWidth = 3; ctx.strokeRect(-27, 112, 54, 36);
    ctx.fillStyle = '#e23b3b'; ctx.fillRect(-5, 118, 10, 24); ctx.fillRect(-12, 125, 24, 10);
  }
  // Nav lights: red port, green starboard, white strobe
  ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(-span, -6, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#2eff7a'; ctx.beginPath(); ctx.arc(span, -6, 6, 0, 7); ctx.fill();
  if (Math.sin(time * 6) > 0.72) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 92, 7, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawSolarWing(ctx, side, span, flight, time) {
  const rootX = side * 30, tipX = side * span;
  const dawnSide = side > 0;
  const lit = dawnSide ? Math.max(flight.sun, 0.55) : Math.min(flight.sun, 0.3);
  const grad = ctx.createLinearGradient(rootX, 0, tipX, 0);
  if (lit > 0.5) { grad.addColorStop(0, '#27407c'); grad.addColorStop(0.55, '#3f6fb8'); grad.addColorStop(1, '#ffd76a'); }
  else { grad.addColorStop(0, '#1c2650'); grad.addColorStop(1, '#2c3a78'); }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(rootX, -34); ctx.lineTo(tipX, -16); ctx.lineTo(tipX, 8); ctx.lineTo(rootX, 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,238,255,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  // Panel cell grid
  ctx.strokeStyle = 'rgba(190,214,255,0.4)'; ctx.lineWidth = 1.2;
  for (let i = 1; i < 9; i++) {
    const x = rootX + (tipX - rootX) * (i / 9);
    ctx.beginPath(); ctx.moveTo(x, -34 + i * 2); ctx.lineTo(x, 26 - i * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(rootX, -4); ctx.lineTo(tipX, -4); ctx.stroke();
  if (dawnSide && flight.chargeRate > 0) {
    ctx.fillStyle = `rgba(255,226,140,${0.35 + Math.sin(time * 5) * 0.18})`;
    ctx.beginPath(); ctx.ellipse(tipX - side * span * 0.22, -6, span * 0.2, 13, 0, 0, 7); ctx.fill();
  }
  // Winglet
  ctx.fillStyle = flight.craft.trim;
  ctx.beginPath(); ctx.moveTo(tipX, 8); ctx.lineTo(tipX, -34); ctx.lineTo(tipX - side * 16, -14); ctx.closePath(); ctx.fill();
}
