# terminator-line-0012

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/didinska21/terminator-line-0012/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/didinska21/terminator-line-0012/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**TERMINATOR LINE: battery is sunlight — dive into dawn to charge, every shadow
valley spends it · 12 sorties x 5 dawns x 4 airframes x 3 winds x 2 sun angles =
1,440 flights · 18 refits · 30 feats · 6-part damage**

Dawn is a place, and it is moving. You fly a solar skimmer along the terminator —
the diagonal line where night becomes morning. On the gold side your panel wings
charge the battery; in indigo shadow valleys and on the night side, every second
spends it. Thread gold rings in the light, drop medicine crates to villages still
in shadow, take the shadow shortcut when you dare, then land on the lit runway
before the battery argument is lost.

## How dawn works

The terminator sweeps east all sortie, so the bright side is a moving address.
Charging is fastest high on the gold side; shadow valleys (the indigo pools on
the minimap) drain you even at noon, but they are the short way to the villages
that need crates. Diving into dawn trades altitude for battery; climbing in
shadow trades battery for a view of where the light went. The HUD says it in
plain words — `CHARGING +18` or `SHADOW DRAIN -19` — and the minimap draws the
line itself, night on the left, dawn on the right.

## Fly it

- Arrows / WASD — pitch and roll · Shift/Ctrl — throttle (mouse wheel too)
- Space — drop a medicine crate · C — chase/cockpit camera
- H — hangar (choose 1 of 4 airframes) · Enter — next sortie
- Mouse drag steers · P pause · M mute

Four airframes trade panel area, battery, speed and crate load. Six damaged parts
(solar wing, battery, motor, tail, both gears) change how she flies. Between the
12 sorties you fit 18 refits, chase 30 feats, and the flight recorder keeps every
landing grade — greased, firm, or hard truth.

## Run it

```sh
python3 -m http.server --directory game 8000
# open http://localhost:8000
```

Static files only, no network, no build step. `main.ts` (Node 22) copies `game/`
and `screenshots/` to the output directory and writes the dossier with the kit's
`vendor/makefun-game.ts`.

## The campaign in numbers

12 sorties across 5 dawns, 4 airframes, 3 winds and 2 sun angles — 1,440
flights before a single refit. 18 refits, 30 feats, 6-part damage, 7 villages,
26 wind turbines, one mirror river, and a flight recorder that grades every
landing. Screenshots: cover crossing the line, lit cockpit on final, shadow
drain over a dark valley, and the greased landing.

## Source layout

- `game/src/config.js` — airframes, refits, feats, winds, sun angles, sorties
- `game/src/world.js` — patchwork valley, river, turbines, villages, terminator
- `game/src/physics.js` — flight model where sunlight is fuel
- `game/src/missions.js` — rings, crates, feats, recorder, landing grades
- `game/src/render.js` — chase-camera dawn valley renderer
- `game/src/aircraft.js` — split-lit solar aircraft
- `game/src/cockpit.js` — seven lit gauges and the damage diagram
- `game/src/hud.js` — ALT/SPD/HDG, battery argument, terminator minimap
- `game/src/input.js`, `game/src/audio.js`, `game/src/shots.js`, `game/src/main.js`
