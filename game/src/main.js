// TERMINATOR LINE — battery is sunlight. Dive into dawn to charge, every shadow
// valley spends it. 12 sorties x 5 dawns x 4 airframes x 3 winds x 2 sun angles.
import { AIRCRAFT, REFITS } from './config.js';
import { buildWorld } from './world.js';
import { newFlight, stepFlight } from './physics.js';
import { newCampaign, objectiveText, checkObjectives, dropCrate, finishSortie, awardFeat } from './missions.js';
import { drawSky, drawWorld, makeCamera } from './render.js';
import { drawAircraftChase } from './aircraft.js';
import { drawCockpit } from './cockpit.js';
import { drawHud, drawOverlay } from './hud.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;
function fitCanvas() {
  canvas.width = Math.max(320, innerWidth); canvas.height = Math.max(240, innerHeight);
}
addEventListener('resize', fitCanvas); fitCanvas();
const audio = makeAudio();
const campaign = newCampaign();
const state = {
  campaign, world: buildWorld(0), flight: null, progress: { rings: 0, crates: 0, chain: 0 },
  camera: 'chase', mode: 'fly', banner: '', bannerUntil: 0, paused: false, time: 0, debrief: [],
};
state.flight = newFlight(campaign.aircraft, campaign.refits);
function banner(text) { state.banner = text; state.bannerUntil = performance.now() + 2600; }
function startSortie(index) {
  campaign.sortie = index;
  state.world = buildWorld(index);
  state.flight = newFlight(campaign.aircraft, campaign.refits);
  state.progress = { rings: 0, crates: 0, chain: 0 };
  state.mode = 'fly'; state.paused = false;
  banner(`${state.world.spec.dawn} — sortie ${index + 1}/12 · ${state.world.spec.wind.name}`);
}
function refitChoices() {
  const base = (campaign.sortie * 3 + campaign.refits.length) % REFITS.length;
  return [0, 1, 2].map(i => REFITS[(base + i * 6) % REFITS.length]);
}
const input = makeInput(canvas, {
  onWheel(dir) { state.flight.throttle = Math.max(0, Math.min(1, state.flight.throttle - dir * 0.07)); },
  onKey(code) {
    audio.unlock();
    if (code === 'KeyM') banner(audio.toggleMute() ? 'Muted' : 'Sound on');
    if (code === 'KeyC') state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
    if (code === 'KeyP' && state.mode === 'fly') state.paused = !state.paused;
    if (code === 'KeyH' && state.mode === 'fly') state.mode = 'hangar';
    if (code === 'Space' && state.mode === 'fly' && !state.paused) {
      const result = dropCrate(state.world, state.flight, state.progress, campaign);
      if (result) { banner(result.text); audio.crate(); }
    }
    if (state.mode === 'hangar' && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(code)) {
      campaign.aircraft = Number(code.slice(-1)) - 1;
      banner(AIRCRAFT[campaign.aircraft].name);
    }
    if (state.mode === 'hangar' && code === 'Enter') startSortie(campaign.sortie);
    if (state.mode === 'debrief' && ['Digit1', 'Digit2', 'Digit3'].includes(code)) {
      const choice = refitChoices()[Number(code.slice(-1)) - 1];
      if (!campaign.refits.includes(choice)) campaign.refits.push(choice);
      banner(`Refit fitted: ${choice}`);
    }
    if (state.mode === 'debrief' && code === 'Enter') {
      if (campaign.sortie >= 11) { campaign.finished = true; startSortie(0); campaign.score = 0; }
      else startSortie(campaign.sortie + 1);
    }
  },
});
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  state.time += dt;
  if (state.mode === 'fly' && !state.paused && !shot) {
    const events = stepFlight(state.flight, state.world, input.read(), dt);
    for (const e of checkObjectives(state.world, state.flight, state.progress, campaign)) {
      banner(e.text); if (e.kind === 'ring') audio.ring(); if (e.kind === 'feat') audio.feat();
    }
    if (state.flight.sun > 0.85 && state.flight.chargeRate > 8) awardFeat(campaign, 'Sun chaser', []);
    if (events.includes('battery-empty')) banner('BATTERY EMPTY — glide for the light or the runway');
    if (Math.abs(state.flight.x) > 2450 || Math.abs(state.flight.y) > 2450) banner('Turn back — the dawn valley ends here');
    if (events.includes('landed') || events.includes('crashed')) {
      if (events.includes('crashed')) audio.crash();
      state.debrief = finishSortie(campaign, state.world, state.flight, state.progress);
      state.mode = 'debrief';
    }
    audio.setMotor(state.flight.throttle, state.flight.chargeRate > 0);
  }
  if (now > state.bannerUntil) state.banner = '';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141b4d'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const fit = Math.min(canvas.width / 1280, canvas.height / 720);
  ctx.translate((canvas.width - 1280 * fit) / 2, (canvas.height - 720 * fit) / 2);
  ctx.scale(fit, fit);
  ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
  drawSky(ctx, state.flight, state.world, state.time);
  const cam = makeCamera(state.flight, state.camera);
  drawWorld(ctx, state.world, state.flight, cam, state.time);
  if (state.camera === 'cockpit') drawCockpit(ctx, state.flight, state.time);
  else drawAircraftChase(ctx, state.flight, state.time);
  drawHud(ctx, { ...state, objective: objectiveText(state.world, state.flight, state.progress) });
  if (state.paused) drawOverlay(ctx, 'PAUSED', ['The terminator waits for no one — except now.'], 'P — resume');
  if (state.mode === 'hangar') {
    drawOverlay(ctx, 'HANGAR — choose your dawn ship', AIRCRAFT.map((a, i) =>
      `${i + 1}. ${a.name} · panel x${a.panel} · battery ${a.battery} · crates ${a.crate}${i === campaign.aircraft ? '  ◀' : ''}`),
      '1-4 choose · ENTER fly this sortie');
  }
  if (state.mode === 'debrief') {
    const choices = refitChoices();
    drawOverlay(ctx, state.flight.crashed ? 'RECORDER DEBRIEF' : 'SORTIE COMPLETE',
      [...state.debrief, `Score ${campaign.score} · feats ${campaign.feats.size}/30 · refits ${campaign.refits.length}/18`,
       'Fit one refit:', ...choices.map((c, i) => `${i + 1}. ${c}`)],
      campaign.sortie >= 11 ? 'ENTER — new campaign of 12 sorties' : '1-3 refit · ENTER next sortie');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
