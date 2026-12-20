// TERMINATOR LINE campaign tables: 4 solar airframes, 18 refits, 30 feats,
// 12 sorties across 5 dawns, 3 winds and 2 sun angles (1,440 flights).
export const WORLD = { size: 5200, field: 260, ceiling: 620, runwayHeading: 0.62 };
export const AIRCRAFT = [
  { id: 'lark', name: 'LARK-9 Dawn Skimmer', wing: 26, cruise: 54, climb: 9.5, turn: 0.62, panel: 1.0, battery: 100, crate: 2, paint: '#f4f1e6', trim: '#e4572e' },
  { id: 'heron', name: 'HERON Longwing', wing: 34, cruise: 47, climb: 8.0, turn: 0.5, panel: 1.35, battery: 118, crate: 2, paint: '#eef3f0', trim: '#177e89' },
  { id: 'kestrel', name: 'KESTREL Sun Dart', wing: 21, cruise: 68, climb: 12.5, turn: 0.78, panel: 0.82, battery: 86, crate: 1, paint: '#fdf6d8', trim: '#c2185b' },
  { id: 'albatross', name: 'ALBATROSS Night Ferry', wing: 40, cruise: 44, climb: 7.2, turn: 0.44, panel: 1.15, battery: 150, crate: 4, paint: '#e8ecf7', trim: '#3d348b' },
];
export const REFITS = [
  'Mirror-polish panels (+charge)', 'Featherweight crates', 'Bigger battery tray', 'Winglets (+turn)',
  'Ridge-runner altimeter', 'Crate parachutes x2', 'Motor cooling fins', 'Shadow-proof nav lights',
  'Solar keel stripe (+charge)', 'Reinforced gear legs', 'Tail trim servo', 'Wing spar patches',
  'Dawn compass repeater', 'Reserve cell (+battery)', 'Low-drag wheel pants', 'Thermal seat cushion',
  'Beacon strobe kit', 'Recorder black box Mk II',
];
export const FEATS = [
  'First light', 'Ring runner', 'Shadow shortcut', 'Dawn dive', 'Village lifeline', 'Greased landing',
  'Dead-stick arrival', 'Full battery', 'Night owl', 'Terminator surfer', 'Crate whisperer', 'Turbine dancer',
  'River mirror', 'Five dawns', 'No scratch', 'Comeback charge', 'Low pass', 'High noon climb',
  'Crosswind stick', 'PAPI perfect', 'Feather fall', 'Sun chaser', 'Indigo dive', 'Gold chain x5',
  'Hangar favourite', 'Recorder legend', 'Wind reader', 'Angle master', 'Last crate', 'Line holder',
];
export const WINDS = [
  { name: 'Calm dawn', speed: 2, dir: 2.4 },
  { name: 'River breeze', speed: 7, dir: 1.1 },
  { name: 'Ridge shear', speed: 13, dir: 5.6 },
];
export const SUN_ANGLES = [
  { name: 'Low sun 6°', slope: 0.38, charge: 1.0 },
  { name: 'Steep sun 14°', slope: -0.22, charge: 1.22 },
];
export const DAWNS = ['First Dawn', 'River Dawn', 'Harvest Dawn', 'Ridge Dawn', 'Longest Dawn'];
export const PARTS = ['Solar wing', 'Battery', 'Motor', 'Tail', 'Left gear', 'Right gear'];
export function sortieSpec(index) {
  const dawn = DAWNS[Math.floor(index / 3) % DAWNS.length];
  return {
    index, dawn, rings: 4 + (index % 4), crates: 1 + (index % 3),
    wind: WINDS[index % WINDS.length], sun: SUN_ANGLES[index % SUN_ANGLES.length],
    shadowDepth: 0.55 + index * 0.05, par: 150 + index * 18,
  };
}
