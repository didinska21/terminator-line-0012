// Screenshot staging (?shot=cover|cockpit|shadow|landing): real game state placed at
// the busiest honest moment — crossing the terminator, on final, in shadow drain,
// and greasing the landing — never a title screen.
import { RUNWAY, sunFactorAt } from './world.js';

function place(state, x, y, z, heading, speed) {
  const f = state.flight;
  f.x = x; f.y = y; f.z = z; f.heading = heading; f.speed = speed;
  f.pitch = 0.03; f.roll = 0.16; f.throttle = 0.66; f.airborne = true;
  f.sun = sunFactorAt(state.world, x, y, z);
  f.chargeRate = f.sun > 0.5 ? 18 : -16;
}
function ringAhead(state, dist, dz) {
  const f = state.flight, ring = state.world.rings[0];
  ring.x = f.x + Math.sin(f.heading) * dist;
  ring.y = f.y + Math.cos(f.heading) * dist;
  ring.z = f.z + dz; ring.done = false;
}
export function stageShot(name, state) {
  const { world, flight, campaign, progress } = state;
  state.mode = 'fly';
  campaign.feats = new Set(['First light','Ring runner','Shadow shortcut','Dawn dive','Village lifeline','Greased landing','Full battery','Sun chaser','Gold chain x5']);
  campaign.refits = ['Mirror-polish panels (+charge)','Winglets (+turn)','Crate parachutes x2','Solar keel stripe (+charge)','Dawn compass repeater','Recorder black box Mk II'];
  if (name === 'cockpit') {
    state.camera = 'cockpit';
    world.terminatorX = -500;
    place(state, RUNWAY.x - Math.sin(RUNWAY.heading) * 520, RUNWAY.y - Math.cos(RUNWAY.heading) * 520, 112, RUNWAY.heading, 44);
    flight.roll = 0.05; flight.battery = 74; flight.chargeRate = 14; flight.sun = 0.86;
    world.rings.forEach(r => { r.done = true; });
    progress.rings = world.spec.rings; progress.crates = world.spec.crates;
    campaign.sortie = 7; campaign.score = 2870;
    state.banner = 'FINAL — PAPI two white, two red';
  } else if (name === 'shadow') {
    state.camera = 'chase';
    const valley = world.shadowValleys[0];
    world.terminatorX = valley.x + 1500;
    place(state, valley.x - 260, valley.y - 520, 196, 0.5, 52);
    flight.battery = 23; flight.sun = 0.08; flight.chargeRate = -19; flight.roll = -0.3;
    world.villages[0].x = valley.x + 180; world.villages[0].y = valley.y + 240;
    world.villages[0].needsCrate = true; world.villages[0].served = false;
    ringAhead(state, 560, 54);
    progress.rings = 2; progress.crates = 0;
    campaign.sortie = 5; campaign.score = 1985; campaign.feats = new Set([...campaign.feats].slice(0, 6)); campaign.refits = campaign.refits.slice(0, 4);
    state.banner = 'SHADOW SHORTCUT — battery is the toll';
  } else if (name === 'landing') {
    state.camera = 'chase';
    world.terminatorX = -350;
    place(state, RUNWAY.x - Math.sin(RUNWAY.heading) * 150, RUNWAY.y - Math.cos(RUNWAY.heading) * 150, 140, RUNWAY.heading, 30);
    world.rings.forEach(r => { r.done = true; });
    flight.x -= Math.cos(RUNWAY.heading) * 55; flight.y += Math.sin(RUNWAY.heading) * 55;
    flight.roll = 0.03; flight.battery = 61; flight.sun = 0.78; flight.chargeRate = 11;
    progress.rings = world.spec.rings; progress.crates = world.spec.crates;
    campaign.sortie = 11; campaign.score = 4310; campaign.feats = new Set([...campaign.feats, 'Dead-stick arrival', 'Crosswind stick', 'PAPI perfect', 'Line holder']);
    state.banner = 'TOUCHDOWN — greased it · recorder saved';
  } else {
    // Cover: chase view straddling the diagonal — nose in dawn gold, tail in indigo,
    // gold ring ahead, lit runway beyond, villages and turbines either side.
    state.camera = 'chase';
    const heading = RUNWAY.heading;
    place(state, 250, -2160, 252, heading, 57);
    world.terminatorX = flight.x - flight.y * world.spec.sun.slope;
    flight.battery = 82; flight.sun = 0.58; flight.chargeRate = 18; flight.roll = 0.22;
    ringAhead(state, 540, 58);
    world.villages[0].x = flight.x + 560; world.villages[0].y = flight.y + 520;
    world.villages[0].needsCrate = true; world.villages[0].served = false;
    world.villages[1].x = flight.x - 620; world.villages[1].y = flight.y + 430;
    world.turbines[0].x = flight.x + 980; world.turbines[0].y = flight.y + 420;
    world.turbines[1].x = flight.x - 860; world.turbines[1].y = flight.y + 980;
    world.turbines[2].x = flight.x + 420; world.turbines[2].y = flight.y + 1350;
    progress.rings = 2; progress.crates = 1;
    campaign.score = 1240; campaign.sortie = 4;
    state.banner = 'RING 3/4  +215 — dawn is fuel';
  }
  state.bannerUntil = performance.now() + 60000;
  return state;
}
