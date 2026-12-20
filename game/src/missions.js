// Sortie objectives: thread gold rings on the bright side, drop medicine crates to
// villages still in indigo shadow, then land before the battery argument is lost.
import { FEATS } from './config.js';
import { clamp } from './random.js';

export function newCampaign() {
  return { sortie: 0, score: 0, refits: [], feats: new Set(), recorder: [], aircraft: 0, finished: false };
}
export function objectiveText(world, flight, progress) {
  if (!flight.airborne) return flight.grade || 'Sortie over';
  if (progress.rings < world.spec.rings) return `Thread gold ring ${progress.rings + 1}/${world.spec.rings} — stay in the light`;
  if (progress.crates < world.spec.crates) return `Drop a crate to a shadow village ${progress.crates + 1}/${world.spec.crates} (SPACE)`;
  return 'Bring her home — land on the lit runway';
}
export function checkObjectives(world, flight, progress, campaign) {
  const events = [];
  const ring = world.rings.find(r => !r.done);
  if (ring && progress.rings < world.spec.rings) {
    const d = Math.hypot(flight.x - ring.x, flight.y - ring.y, (flight.z - ring.z) * 1.25);
    if (d < ring.r) {
      ring.done = true; progress.rings++; progress.chain++;
      const bonus = flight.sun > 0.6 ? 140 : 80;
      campaign.score += bonus + progress.chain * 25;
      events.push({ kind: 'ring', text: `RING ${progress.rings}/${world.spec.rings}  +${bonus + progress.chain * 25}` });
      if (progress.chain >= 5) awardFeat(campaign, 'Gold chain x5', events);
    }
  }
  return events;
}
export function dropCrate(world, flight, progress, campaign) {
  if (flight.crates <= 0 || !flight.airborne) return null;
  flight.crates--;
  let best = null, bestD = 1e9;
  for (const v of world.villages) {
    if (!v.needsCrate || v.served) continue;
    const d = Math.hypot(flight.x - v.x, flight.y - v.y);
    if (d < bestD) { bestD = d; best = v; }
  }
  const hit = best && bestD < 330;
  if (hit) {
    best.served = true; progress.crates++; campaign.score += 220;
    awardFeat(campaign, 'Village lifeline', []);
    return { kind: 'crate', text: `CRATE TO ${best.name.toUpperCase()}  +220`, x: best.x, y: best.y };
  }
  return { kind: 'crate-miss', text: 'Crate in a field — the recorder saw that', x: flight.x, y: flight.y };
}
export function awardFeat(campaign, name, events) {
  if (!campaign.feats.has(name) && FEATS.includes(name)) {
    campaign.feats.add(name); campaign.score += 60;
    events.push({ kind: 'feat', text: `FEAT — ${name}  +60` });
  }
}
export function finishSortie(campaign, world, flight, progress) {
  const lines = [
    `${world.spec.dawn} · sortie ${campaign.sortie + 1}/12 · ${world.spec.wind.name} · ${world.spec.sun.name}`,
    `Rings ${progress.rings}/${world.spec.rings} · crates ${progress.crates}/${world.spec.crates} · ${Math.round(flight.distance / 100) / 10} km`,
    `${flight.grade} · battery ${Math.round(flight.battery)}/${Math.round(flight.capacity)}`,
  ];
  campaign.recorder.unshift(...lines);
  if (flight.landed && flight.grade.startsWith('GREASED')) awardFeat(campaign, 'Greased landing', []);
  if (flight.battery >= flight.capacity - 1) awardFeat(campaign, 'Full battery', []);
  if (flight.sun < 0.25) awardFeat(campaign, 'Indigo dive', []);
  campaign.score += clamp(Math.round(flight.battery), 0, 160);
  return lines;
}
