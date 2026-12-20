// Flight model where sunlight is fuel: panels charge in dawn gold, shadow valleys
// and the indigo side spend battery, and six damaged parts change how she flies.
import { AIRCRAFT, PARTS } from './config.js';
import { sunFactorAt, terrainHeight, RUNWAY } from './world.js';
import { clamp, angleWrap } from './random.js';

export function newFlight(aircraftIndex, refits) {
  const craft = AIRCRAFT[aircraftIndex];
  return {
    craft, x: RUNWAY.x - Math.sin(RUNWAY.heading) * 260, y: RUNWAY.y - Math.cos(RUNWAY.heading) * 260,
    z: 205, heading: RUNWAY.heading, pitch: 0.02, roll: 0, speed: craft.cruise, throttle: 0.62,
    battery: craft.battery * 0.78, capacity: craft.battery + refits.filter(r => r.includes('battery')).length * 14,
    chargeRate: 0, sun: 0.5, crates: craft.crate, damage: PARTS.map(() => 0),
    airborne: true, landed: false, crashed: false, grade: '', sink: 0, time: 0, distance: 0,
  };
}
export function stepFlight(f, world, input, dt) {
  if (!f.airborne) return [];
  const events = [];
  f.time += dt;
  const wingHurt = (f.damage[0]) / 100, tailHurt = f.damage[3] / 100, motorHurt = f.damage[2] / 100;
  f.throttle = clamp(f.throttle + input.throttle * dt * 0.55, 0, 1);
  const power = f.battery > 0 ? f.throttle * (1 - motorHurt * 0.55) : 0;
  const targetRoll = clamp(input.roll, -1, 1) * 0.85 + wingHurt * 0.22;
  f.roll += (targetRoll - f.roll) * Math.min(1, dt * 3.4);
  f.heading += Math.sin(f.roll) * f.craft.turn * dt * clamp(f.speed / 46, 0.55, 1.25) + tailHurt * 0.05 * dt;
  f.heading += (world.spec.wind.speed / 900) * Math.sin(world.spec.wind.dir - f.heading) * dt;
  const targetPitch = clamp(input.pitch, -1, 1) * 0.42;
  f.pitch += (targetPitch - f.pitch) * Math.min(1, dt * 2.6);
  const stall = f.speed < 27;
  const accel = power * 17 - 6.5 - Math.sin(f.pitch) * 21 - Math.abs(f.roll) * 3.2 - (f.crates * 0.7);
  f.speed = clamp(f.speed + accel * dt, 14, 96);
  const lift = clamp((f.speed - 24) / 30, 0, 1.15);
  f.sink = Math.sin(f.pitch) * f.speed * lift - (stall ? 13 : 1.6) + power * 2.4;
  f.x += Math.sin(f.heading) * f.speed * dt;
  f.y += Math.cos(f.heading) * f.speed * dt;
  f.z += f.sink * dt;
  f.distance += f.speed * dt;
  // The terminator sweeps east; dawn is a place you must keep up with.
  world.terminatorX += dt * 7.5;
  f.sun = sunFactorAt(world, f.x, f.y, f.z);
  const panelHealth = 1 - wingHurt * 0.6;
  const charge = f.sun * 21 * f.craft.panel * panelHealth * world.spec.sun.charge;
  const spend = 3.2 + power * 10.5 + (1 - f.sun) * 13 * world.spec.shadowDepth;
  f.chargeRate = charge - spend;
  f.battery = clamp(f.battery + f.chargeRate * dt, 0, f.capacity);
  if (f.battery <= 0 && power > 0) events.push('battery-empty');
  if (stall) events.push('stall');
  const ground = terrainHeight(f.x, f.y);
  if (f.z <= ground + 3) {
    f.z = ground + 3; f.airborne = false;
    const onRunway = runwayDistance(f) < 1;
    const gentle = f.sink > -7 && f.speed < 58 && Math.abs(f.roll) < 0.34;
    if (onRunway && gentle) { f.landed = true; f.grade = gradeLanding(f); events.push('landed'); }
    else if (gentle && f.speed < 44) { f.landed = true; f.grade = 'Field landing — walk away'; hurt(f, 4, 26); hurt(f, 5, 18); events.push('landed'); }
    else { f.crashed = true; f.grade = 'Hard arrival — recorder keeps the truth'; hurt(f, 0, 34); hurt(f, 2, 28); hurt(f, 3, 22); events.push('crashed'); }
  }
  f.z = Math.min(f.z, 640);
  return events;
}
export function runwayDistance(f) {
  const dx = f.x - RUNWAY.x, dy = f.y - RUNWAY.y;
  const along = dx * Math.sin(RUNWAY.heading) + dy * Math.cos(RUNWAY.heading);
  const across = dx * Math.cos(RUNWAY.heading) - dy * Math.sin(RUNWAY.heading);
  return Math.max(Math.abs(along) / (RUNWAY.length / 2), Math.abs(across) / (RUNWAY.width / 2));
}
export function gradeLanding(f) {
  const centre = runwayDistance(f);
  if (f.sink > -2.4 && centre < 0.45 && f.speed < 46) return 'GREASED — PAPI perfect';
  if (f.sink > -4.5 && centre < 0.8) return 'Firm and fair';
  return 'Arrived, mostly';
}
export function hurt(f, part, amount) { f.damage[part] = clamp(f.damage[part] + amount, 0, 100); }
export function headingDeg(f) { return ((f.heading * 180 / Math.PI) % 360 + 360) % 360; }
export function bearingTo(f, x, y) { return angleWrap(Math.atan2(x - f.x, y - f.y) - f.heading); }
